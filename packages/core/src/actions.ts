import type { ActionCondition, PermissionContext } from "@better-permission/types";

/** Registry of action -> condition. Actions are registered at config time. */
export class ActionRegistry {
  private readonly map = new Map<string, ActionCondition<PermissionContext>>();

  add(action: string, condition: ActionCondition<PermissionContext>): void {
    this.map.set(action, condition);
  }

  get(action: string): ActionCondition<PermissionContext> | undefined {
    return this.map.get(action);
  }

  has(action: string): boolean {
    return this.map.has(action);
  }

  list(): string[] {
    return Array.from(this.map.keys());
  }

  size(): number {
    return this.map.size;
  }
}
