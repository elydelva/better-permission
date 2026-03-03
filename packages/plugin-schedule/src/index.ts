import type { PermissionPlugin } from "@better-permission/core";
import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export interface ScheduleRule {
  action: string;
  from?: string;
  to?: string;
  timezone?: string;
}

function parseTimeOrDate(value: string): Date {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid date/time: ${value}`);
  return d;
}

function getNowInTimezone(timezone?: string): Date {
  if (!timezone) return new Date();
  try {
    const str = new Date().toLocaleString("en-US", { timeZone: timezone });
    return new Date(str);
  } catch {
    return new Date();
  }
}

function isWithinWindow(now: Date, from?: string, to?: string): boolean {
  if (!from && !to) return true;
  if (from) {
    const fromDate = parseTimeOrDate(from);
    if (now < fromDate) return false;
  }
  if (to) {
    const toDate = parseTimeOrDate(to);
    if (now > toDate) return false;
  }
  return true;
}

/**
 * Schedule plugin. Restricts actions to a time window.
 * from/to: ISO date or time (e.g. "2025-01-01", "09:00").
 */
export function createSchedulePlugin(rules: ScheduleRule[]): PermissionPlugin {
  const map = new Map<string, ScheduleRule>();
  for (const rule of rules) {
    map.set(rule.action, rule);
  }

  return {
    name: "schedule",
    version: "1.0.0",

    evaluators: [
      {
        priority: 80,
        evaluate: (action: string, context: PermissionContext): EvaluationResult | null => {
          const rule = map.get(action);
          if (!rule) return null;

          const now = getNowInTimezone(rule.timezone);
          const ok = isWithinWindow(now, rule.from, rule.to);
          if (!ok) {
            return {
              allowed: false,
              reason: "schedule",
              detail: { from: rule.from, to: rule.to },
            };
          }
          return null;
        },
      },
    ],
  };
}
