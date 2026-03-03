/** Store for rate limiting. Key typically = userId:action or similar. */
export interface RateLimitStore {
  check(key: string, limit: number, windowMs: number): Promise<boolean>;
  record(key: string): Promise<void>;
}

/** Store for quota (cumulative usage per period). */
export interface QuotaStore {
  getUsage(userId: string, action: string, periodKey: string): Promise<number>;
  increment(userId: string, action: string, periodKey: string): Promise<void>;
}

/** Delegation: delegatee acts with delegator's permissions. */
export interface DelegationStore {
  getDelegation(
    delegateeId: string,
    action: string
  ): Promise<{ delegatorId: string; expiresAt: Date } | null>;
}

/** Breakglass: super-admin bypass with justification. */
export interface BreakglassStore {
  record(userId: string, action: string, justification: string, expiresAt: Date): Promise<void>;
}

/** Evaluates if a flag is active for the context. */
export type FlagEvaluator<TContext = Record<string, unknown>> = (
  flagKey: string,
  context: TContext
) => Promise<boolean> | boolean;
