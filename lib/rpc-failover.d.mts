export function rpcEndpoints(env?: Record<string, string | undefined>): string[];
export function requestRpc(
  method: string,
  params: unknown[],
  options?: {
    endpoints?: string[];
    fetchImpl?: typeof fetch;
    onFallback?: () => void;
  },
): Promise<unknown>;
