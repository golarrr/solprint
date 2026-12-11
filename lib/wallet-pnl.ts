import 'server-only';
import {pnlExtremes,type RealizedPnlRow} from './pnl-extremes.mjs';

export type TokenPnl = {realized:string|null;averageBuy:string|null;buyCount:number};
export type WalletPnl = {tokens:Record<string,TokenPnl>;totalTokens:number;returned:number;asOf:string;extremes:{profit:RealizedPnlRow|null;loss:RealizedPnlRow|null}}|null;

const decimal=/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;
function value(input:unknown):string|null {return typeof input === 'string' && input.length<=100 && decimal.test(input) ? input : null;}

export async function walletPnl(address:string,mints:string[]):Promise<WalletPnl> {
  try {
    const url=new URL(`https://pro-api.coingecko.com/api/v3/onchain/wallets/${address}/pnl`);
    url.searchParams.set('networks','solana');url.searchParams.set('per_page','300');
    const response=await fetch(url,{headers:{'x-cg-pro-api-key':process.env.COINGECKO_API_KEY!},signal:AbortSignal.timeout(10000),cache:'no-store'});
    if (!response.ok) return null;
    const payload:unknown=await response.json();
    if (!payload || typeof payload!=='object' || !('data' in payload) || !payload.data || typeof payload.data!=='object' || !('attributes' in payload.data) || !payload.data.attributes || typeof payload.data.attributes!=='object') return null;
    const a=payload.data.attributes;
    if (!('wallet_address' in a) || a.wallet_address!==address || !('total_tokens' in a) || !Number.isSafeInteger(a.total_tokens) || (a.total_tokens as number)<0 || !('token_stats' in a) || !Array.isArray(a.token_stats) || a.token_stats.length>300) return null;
    const tokens:Record<string,TokenPnl>={};const wanted=new Set(mints);const rows:RealizedPnlRow[]=[];
    for (const item of a.token_stats) {
      if (!item || typeof item!=='object' || item.network!=='solana' || typeof item.address!=='string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(item.address) || !Number.isSafeInteger(item.total_buy_count) || item.total_buy_count<0) continue;
      rows.push({mint:item.address,name:typeof item.name==='string' ? item.name.slice(0,80) : null,realized:value(item.realized_pnl_usd)});
      if (wanted.has(item.address)) tokens[item.address]={realized:value(item.realized_pnl_usd),averageBuy:item.total_buy_count>0?value(item.average_buy_price_usd):null,buyCount:item.total_buy_count};
    }
    return {tokens,totalTokens:a.total_tokens as number,returned:a.token_stats.length,asOf:new Date().toISOString(),extremes:pnlExtremes(rows)};
  } catch {return null;}
}
