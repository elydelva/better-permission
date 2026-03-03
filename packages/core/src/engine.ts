import type { CoreRequest, CoreResponse, DispatchableEngine } from "@better-agnostic/handler";
import { ActionNotFoundError } from "@better-permission/errors";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";
import { ActionRegistry } from "./actions.js";
import type { PermissionEngineHooks, PermissionPlugin } from "./plugin.js";
import { buildRoutes } from "./routes.js";

export interface PermissionConfig {
  /** Actions: record of action key -> condition function */
  actions: Record<string, (ctx: PermissionContext) => EvaluationResult | Promise<EvaluationResult>>;
  plugins?: PermissionPlugin[];
}

export class PermissionEngine implements DispatchableEngine<PermissionContext> {
  readonly actions: ActionRegistry;
  readonly hooks: Partial<PermissionEngineHooks>;
  private _initDone = false;

  constructor(private readonly config: PermissionConfig) {
    this.actions = new ActionRegistry();
    for (const [action, condition] of Object.entries(config.actions)) {
      this.actions.add(action, condition);
    }
    this.hooks = this.mergePluginHooks(config.plugins ?? []);
    this.attachPluginServices();
  }

  private attachPluginServices(): void {
    for (const plugin of this.config.plugins ?? []) {
      const services = plugin.createServices?.(this);
      if (services) {
        for (const [key, svc] of Object.entries(services)) {
          (this as Record<string, unknown>)[key] = svc;
        }
      }
    }
  }

  getPlugin<T>(name: string): T | undefined {
    return (this as Record<string, unknown>)[name] as T | undefined;
  }

  addAction(
    action: string,
    condition: (ctx: PermissionContext) => EvaluationResult | Promise<EvaluationResult>
  ): void {
    this.actions.add(action, condition);
  }

  async evaluate(action: string, context: PermissionContext): Promise<EvaluationResult> {
    if (this.hooks.onBeforeEvaluate) {
      await Promise.resolve(this.hooks.onBeforeEvaluate({ action, context }));
    }

    const evaluators = this.collectEvaluators();
    for (const ev of evaluators) {
      const result = await Promise.resolve(ev.evaluate(action, context));
      if (result != null) {
        if (this.hooks.onAfterEvaluate) {
          await Promise.resolve(this.hooks.onAfterEvaluate({ action, context, result }));
        }
        return result;
      }
    }

    const condition = this.actions.get(action);
    if (!condition) {
      throw new ActionNotFoundError(action);
    }

    const result = await Promise.resolve(condition(context));

    if (this.hooks.onAfterEvaluate) {
      await Promise.resolve(this.hooks.onAfterEvaluate({ action, context, result }));
    }

    return result;
  }

  private collectEvaluators(): import("./plugin.js").PermissionEvaluator[] {
    const out: import("./plugin.js").PermissionEvaluator[] = [];
    for (const p of this.config.plugins ?? []) {
      for (const ev of p.evaluators ?? []) {
        out.push(ev);
      }
    }
    out.sort((a, b) => b.priority - a.priority);
    return out;
  }

  private mergePluginHooks(plugins: PermissionPlugin[]): Partial<PermissionEngineHooks> {
    const merged: Partial<PermissionEngineHooks> = {};
    for (const p of plugins) {
      if (p.hooks) {
        Object.assign(merged, p.hooks);
      }
    }
    return merged;
  }

  async init(): Promise<void> {
    if (this._initDone) return;
    for (const plugin of this.config.plugins ?? []) {
      if (plugin.init) {
        await plugin.init(this);
      }
    }
    this._initDone = true;
  }

  getRoutes(): Array<{
    method: string;
    path: string;
    handler: (ctx: unknown) => Promise<CoreResponse> | CoreResponse;
  }> {
    const routes = buildRoutes(this.config.plugins);
    return routes.map((r) => ({
      method: r.method,
      path: r.path,
      handler: (ctx: unknown) =>
        r.handler(ctx as { engine: PermissionEngine; req: CoreRequest<PermissionContext> }),
    }));
  }
}
