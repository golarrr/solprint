const key = process.env.COINGECKO_API_KEY;
const plan = process.env.COINGECKO_PLAN;
if (!key || !['pro','demo'].includes(plan)) { console.error('Set COINGECKO_API_KEY and COINGECKO_PLAN (pro or demo) in your environment.'); process.exit(1); }
const base = plan === 'pro' ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3';
const header = plan === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key';
try {
 const response = await fetch(`${base}/simple/price?ids=solana&vs_currencies=usd&include_last_updated_at=true`, {headers:{[header]:key},signal:AbortSignal.timeout(10000)});
 if (!response.ok) { console.error(`CoinGecko request failed (HTTP ${response.status}). Check your plan, key and entitlement.`); process.exitCode=1; }
 else { const data = await response.json(); if (typeof data?.solana?.usd !== 'number') throw new Error('Unexpected price response'); console.log(JSON.stringify({solanaUsd:data.solana.usd,lastUpdatedAt:data.solana.last_updated_at ?? null})); }
} catch { console.error('CoinGecko request failed or returned an invalid response.'); process.exitCode=1; }
