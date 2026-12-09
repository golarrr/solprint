const PUBLIC_RPC = 'https://api.mainnet-beta.solana.com';

export function rpcEndpoints(env = process.env) {
  const primary = env.SOLANA_RPC_URL || PUBLIC_RPC;
  const fallback = env.SOLANA_RPC_FALLBACK_URL || PUBLIC_RPC;
  for (const endpoint of [primary, fallback]) {
    try {
      if (new URL(endpoint).protocol !== 'https:') throw new Error();
    } catch {
      throw new Error('Solana RPC endpoints must be valid HTTPS URLs.');
    }
  }
  return primary === fallback ? [primary] : [primary, fallback];
}

export async function requestRpc(method, params, {endpoints = rpcEndpoints(), fetchImpl = fetch, onFallback} = {}) {
  const body = JSON.stringify({jsonrpc:'2.0',id:1,method,params});
  for (let index = 0; index < endpoints.length; index++) {
    try {
      const response = await fetchImpl(endpoints[index],{
        method:'POST',headers:{'Content-Type':'application/json'},body,
        signal:AbortSignal.timeout(10000),cache:'no-store',
      });
      if (!response.ok) {
        if (response.status === 400 || response.status === 404) throw new Error('Invalid Solana RPC request.');
        throw new Error('Solana RPC provider unavailable.');
      }
      const data = await response.json();
      if (!data || typeof data !== 'object' || !Object.hasOwn(data,'result')) {
        throw new Error('Solana RPC provider returned an invalid response.');
      }
      if (index > 0) onFallback?.();
      return data.result;
    } catch (error) {
      if (error instanceof Error && error.message === 'Invalid Solana RPC request.') throw error;
      if (index === endpoints.length - 1) throw new Error('Solana RPC providers are unavailable. Please try again shortly.');
    }
  }
  throw new Error('Solana RPC providers are unavailable. Please try again shortly.');
}
