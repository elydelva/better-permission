import type { EvaluationResult, PermissionContext } from "@better-permission/types";

export interface ClientOptions {
  baseURL: string;
  getHeaders?: () => Record<string, string> | Promise<Record<string, string>>;
  fetchFn?: typeof fetch;
}

async function request<T>(
  baseURL: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    fetchFn?: typeof fetch;
  }
): Promise<T> {
  const url = `${baseURL.replace(/\/$/, "")}${path}`;
  const res = await (options.fetchFn ?? fetch)(url, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    body: options.body != null ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
    throw new Error(err.message ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export function createBetterPermissionClient(options: ClientOptions) {
  const { baseURL, getHeaders, fetchFn } = options;

  async function headers(): Promise<Record<string, string>> {
    return (await getHeaders?.()) ?? {};
  }

  return {
    actions: {
      list: async (): Promise<string[]> => {
        const data = await request<{ actions: string[] }>(baseURL, "/permissions/actions", {
          headers: await headers(),
          fetchFn,
        });
        return data?.actions ?? [];
      },
    },
    evaluate: async (action: string, context?: PermissionContext): Promise<EvaluationResult> => {
      return request<EvaluationResult>(baseURL, "/permissions/evaluate", {
        method: "POST",
        body: { action, context: context ?? {} },
        headers: await headers(),
        fetchFn,
      });
    },
  };
}

export type BetterPermissionClient = ReturnType<typeof createBetterPermissionClient>;
