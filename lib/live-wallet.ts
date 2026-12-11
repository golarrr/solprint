import 'server-only';
import {requestRpc} from './rpc-failover.mjs';
import {compareHoldingValue,holdingValueOverOneDollar} from './amount.mjs';
import {tokenMetadataFor} from './token-metadata';

export type WalletOverview = {
  address: string; asOf: string; slot: number; lamports: string;
  solPriceUsd: number | null; priceUpdatedAt: string | null;
  activity: { signature: string; blockTime: number | null; failed: boolean }[];
  activityLimit: number; priceIssue: string | null;
  tokens: {mint: string; amountRaw: string; decimals: number; priceUsd: string | null; name: string | null; symbol:string|null; coinId:string|null; imageUrl:string|null}[];
  tokenCount: number; tokenLimit: number; pricedTokenLimit: number; tokenIssue: string | null;
  rpcFallbackUsed: boolean;
};
const limit = 20;
const tokenLimit = 40;
const pricedTokenLimit = 40;
const tokenPrograms = [
  'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
];
const mintPattern = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const decimalPattern = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;
const cache = new Map<string, {expires: number; value: Promise<WalletOverview>}>();
function rpc(method: string, params: unknown[], onFallback: () => void) {
  return requestRpc(method,params,{onFallback});
}
async function price(): Promise<{value: number | null; updated: string | null; issue: string | null}> {
  const key = process.env.COINGECKO_API_KEY; const plan = process.env.COINGECKO_PLAN;
  if (!key || (plan !== 'demo' && plan !== 'pro')) return {value:null,updated:null,issue:'CoinGecko is not configured.'};
  try {
    const base = plan === 'pro' ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3';
    const response = await fetch(`${base}/simple/price?ids=solana&vs_currencies=usd&include_last_updated_at=true`, {headers:{[plan === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key']: key}, signal:AbortSignal.timeout(10000), next:{revalidate:60}});
    if (!response.ok) return {value:null,updated:null,issue:response.status===429?'CoinGecko rate limit reached.':'CoinGecko price unavailable.'};
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || !('solana' in data) || !data.solana || typeof data.solana !== 'object' || !('usd' in data.solana) || typeof data.solana.usd !== 'number' || !Number.isFinite(data.solana.usd) || data.solana.usd < 0) throw new Error('invalid price');
    const timestamp = 'last_updated_at' in data.solana && typeof data.solana.last_updated_at === 'number' && Number.isFinite(data.solana.last_updated_at) ? data.solana.last_updated_at : null;
    const date = timestamp !== null ? new Date(timestamp * 1000) : null;
    return {value:data.solana.usd,updated:date && !Number.isNaN(date.valueOf()) ? date.toISOString() : null,issue:null};
  } catch {return {value:null,updated:null,issue:'CoinGecko price unavailable.'};}
}
function coingeckoConfig() {
  const key = process.env.COINGECKO_API_KEY;
  const plan = process.env.COINGECKO_PLAN;
  if (!key || (plan !== 'demo' && plan !== 'pro')) return null;
  return {key,base:plan === 'pro' ? 'https://pro-api.coingecko.com/api/v3' : 'https://api.coingecko.com/api/v3',header:plan === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key'};
}
async function tokenPrices(mints:string[]): Promise<{prices:Record<string,string>;issue:string|null}> {
  if (mints.length === 0) return {prices:{},issue:null};
  const config = coingeckoConfig();
  if (!config) return {prices:{},issue:'CoinGecko is not configured; token prices are unavailable.'};
  try {
    const response = await fetch(`${config.base}/onchain/simple/networks/solana/token_price/${mints.join(',')}`, {
      headers:{[config.header]:config.key},signal:AbortSignal.timeout(10000),next:{revalidate:60},
    });
    if (!response.ok) return {prices:{},issue:response.status === 429 ? 'CoinGecko token-price rate limit reached.' : `CoinGecko token prices unavailable (HTTP ${response.status}).`};
    const data:unknown = await response.json();
    if (!data || typeof data !== 'object' || !('data' in data) || !data.data || typeof data.data !== 'object' ||
      !('attributes' in data.data) || !data.data.attributes || typeof data.data.attributes !== 'object' ||
      !('token_prices' in data.data.attributes) || !data.data.attributes.token_prices || typeof data.data.attributes.token_prices !== 'object' ||
      Array.isArray(data.data.attributes.token_prices)) throw new Error('Invalid CoinGecko response.');
    const raw = data.data.attributes.token_prices as Record<string,unknown>;
    const prices:Record<string,string> = {};
    for (const mint of mints) {
      const value = raw[mint];
      if (value !== undefined && value !== null && (typeof value !== 'string' || !decimalPattern.test(value))) throw new Error('Invalid CoinGecko token price.');
      if (typeof value === 'string' && decimalPattern.test(value)) prices[mint] = value;
    }
    return {prices,issue:null};
  } catch {
    return {prices:{},issue:'CoinGecko token prices unavailable.'};
  }
}
async function tokenHoldings(address:string,onFallback:()=>void):Promise<{tokens:WalletOverview['tokens'];tokenCount:number;tokenIssue:string|null}> {
  try {
    const responses = await Promise.all(tokenPrograms.map(programId =>
      rpc('getTokenAccountsByOwner',[address,{programId},{encoding:'jsonParsed',commitment:'finalized'}],onFallback)));
    const holdings = new Map<string,{amount:bigint;decimals:number}>();
    for (const response of responses) {
      if (!response || typeof response !== 'object' || !('value' in response) || !Array.isArray(response.value) || response.value.length > 2000) throw new Error('Invalid or excessive token accounts.');
      for (const account of response.value) {
        const info = account?.account?.data?.parsed?.info;
        const mint:unknown = info?.mint;
        const amount:unknown = info?.tokenAmount?.amount;
        const decimals:unknown = info?.tokenAmount?.decimals;
        if (typeof mint !== 'string' || !mintPattern.test(mint) || typeof amount !== 'string' || !/^\d+$/.test(amount) ||
          !Number.isInteger(decimals) || (decimals as number) < 0 || (decimals as number) > 255) throw new Error('Invalid parsed token account.');
        const previous = holdings.get(mint);
        if (previous && previous.decimals !== decimals) throw new Error('Inconsistent token decimals.');
        holdings.set(mint,{amount:(previous?.amount ?? 0n)+BigInt(amount),decimals:decimals as number});
      }
    }
    const nonzero = [...holdings].filter(([,token]) => token.amount > 0n).sort(([a],[b]) => a.localeCompare(b));
    const shown = nonzero.slice(0,tokenLimit);
    const {prices,issue} = await tokenPrices(shown.slice(0,pricedTokenLimit).map(([mint]) => mint));
    const tokens = shown.map(([mint,token]) => ({mint,amountRaw:token.amount.toString(),decimals:token.decimals,priceUsd:prices[mint] ?? null}));
    const topMints = tokens.filter((token):token is typeof token & {priceUsd:string}=>token.priceUsd !== null && holdingValueOverOneDollar(token))
      .sort((a,b)=>compareHoldingValue(a,b) || a.mint.localeCompare(b.mint)).slice(0,5).map(token=>token.mint);
    const metadata = await tokenMetadataFor(topMints);
    return {
      tokens:tokens.map(token=>({...token,name:metadata[token.mint]?.name ?? null,symbol:metadata[token.mint]?.symbol ?? null,
        coinId:metadata[token.mint]?.listing === 'verified' ? metadata[token.mint].coinId : null,imageUrl:metadata[token.mint]?.imageUrl ?? null})),
      tokenCount:nonzero.length,
      tokenIssue:issue,
    };
  } catch {
    return {tokens:[],tokenCount:0,tokenIssue:'Token accounts could not be loaded. Native SOL and recent activity may still be available.'};
  }
}
async function load(address:string): Promise<WalletOverview> {
  let rpcFallbackUsed = false;
  const onFallback = () => {rpcFallbackUsed = true;};
  const [balance, signatures, market, holdings] = await Promise.all([rpc('getBalance',[address,{commitment:'finalized'}],onFallback),rpc('getSignaturesForAddress',[address,{commitment:'finalized',limit}],onFallback),price(),tokenHoldings(address,onFallback)]);
  if (!balance || typeof balance !== 'object' || !('value' in balance) || !Number.isSafeInteger(balance.value) || (balance.value as number) < 0 || !('context' in balance) || !balance.context || typeof balance.context !== 'object' || !('slot' in balance.context) || !Number.isSafeInteger(balance.context.slot)) throw new Error('Solana RPC returned an invalid balance.');
  if (!Array.isArray(signatures) || signatures.length > limit) throw new Error('Solana RPC returned invalid activity.');
  const activity = signatures.map((item:unknown) => {
    if (!item || typeof item !== 'object' || !('signature' in item) || typeof item.signature !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(item.signature) || !('err' in item) || !('blockTime' in item) || (item.blockTime !== null && (!Number.isSafeInteger(item.blockTime) || (item.blockTime as number) < 0))) throw new Error('Solana RPC returned invalid activity.');
    return {signature:item.signature,blockTime:item.blockTime as number|null,failed:item.err !== null};
  });
  return {address, asOf:new Date().toISOString(),slot:balance.context.slot as number,lamports:String(balance.value),solPriceUsd:market.value,priceUpdatedAt:market.updated,priceIssue:market.issue,activity,activityLimit:limit,
    tokens:holdings.tokens,tokenCount:holdings.tokenCount,tokenLimit,pricedTokenLimit,tokenIssue:holdings.tokenIssue,rpcFallbackUsed};
}
export function getWalletOverview(address:string) {
  const now=Date.now(); const existing=cache.get(address); if(existing && existing.expires>now) return existing.value;
  if(cache.size>=100) {for(const [key,item] of cache) if(item.expires<=now) cache.delete(key); if(cache.size>=100) cache.delete(cache.keys().next().value!);}
  const value=load(address).catch(error=>{cache.delete(address); throw error;}); cache.set(address,{expires:now+30000,value}); return value;
}
