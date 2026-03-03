/** Result of evaluating a permission for an action */
export interface EvaluationResult {
  allowed: boolean;
  reason?: string;
  detail?: Record<string, unknown>;
}

/** Context passed to condition functions. Injected server-side via handler getAuthContext. */
export interface PermissionContext {
  user?: {
    id: string;
    roles?: string[];
    groups?: string[];
    [key: string]: unknown;
  };
  /** Scope for multi-tenant (org, tenant). */
  scope?: string;
  [key: string]: unknown;
}

export type {
  RateLimitStore,
  QuotaStore,
  DelegationStore,
  BreakglassStore,
  FlagEvaluator,
} from "./stores.js";

/** Condition function for an action. Returns EvaluationResult. */
export type ActionCondition<TContext extends PermissionContext = PermissionContext> = (
  ctx: TContext
) => EvaluationResult | Promise<EvaluationResult>;

/** Action definition: action key + condition */
export interface ActionDefinition<TContext extends PermissionContext = PermissionContext> {
  action: string;
  condition: ActionCondition<TContext>;
}

/** Store for whitelist entries (userId, action). Used by plugin-whitelist. */
export interface WhitelistStore {
  has(userId: string, action: string, context?: PermissionContext): Promise<boolean>;
  add(userId: string, action: string): Promise<void>;
  remove(userId: string, action: string): Promise<void>;
  list(userId?: string): Promise<Array<{ userId: string; action: string }>>;
}
