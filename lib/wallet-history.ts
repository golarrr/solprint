import 'server-only';
import {tradePeriod,tradeWindows,summarizeTrades,type TradePeriod} from './trade-period.mjs';
import {tokenMetadataFor,type TokenMetadata} from './token-metadata';
import {walletPnl,type WalletPnl} from './wallet-pnl';
import {walletLegends,type Legends} from './wallet-legends.mjs';
import {recapInsights,type RecapInsights} from './recap-insights.mjs';

export type TradeHistory = {
  period: TradePeriod;
  requestedStart: string;
  requestedEnd: string;
  asOf: string;
  records: number;
  transactions: number;
  activeDaysUtc: number;
  distinctMintsInTradeLegs: number;
  busiestHourUtc: {hour:number;transactions:number} | null;
  recent: {id:string;signature:string;timestamp:string;fromMint:string;toMint:string;dex?:string|null;volumeUsd?:string|null}[];
  dailyActivity:{date:string;transactions:number}[];
  topTraded:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topReceived:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topSent:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topVenues:{dex:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  tokenMetadata:Record<string,TokenMetadata>;
  pnl:WalletPnl;
  legends:Legends;
  insights:RecapInsights;
  memeActivity:{classified:number;unknown:number;checked:number;eligible:number};
  observedStart:string|null; observedEnd:string|null;
  windowIssues:{from:string;to:string;status:string}[];
  coverage: {
    windowsRequested:number;
    windowsExhausted:number;
    windowsCapped:number;
    windowsFailed:number;
    requests:number;
    retrieval:'exhausted'|'partial';
    providerHistory:'unknown';
  };
};

type Trade = TradeHistory['recent'][number];
const MAX_PAGES_PER_WINDOW = 2;
const PER_PAGE = 300;
const MAX_WINDOWS = 14;
const cache = new Map<string,{expires:number;value:Promise<TradeHistory>}>();
const base58 = /^[1-9A-HJ-NP-Za-km-z]{32,88}$/;

function parsePage(payload:unknown) {
  if (!payload || typeof payload !== 'object' || !('data' in payload) || !Array.isArray(payload.data) ||
    payload.data.length > PER_PAGE || !('meta' in payload) || !payload.meta || typeof payload.meta !== 'object' ||
    !('next_cursor' in payload.meta) || (payload.meta.next_cursor !== null && typeof payload.meta.next_cursor !== 'string')) {
    throw new Error('Invalid CoinGecko wallet-trades response.');
  }
  const trades:Trade[] = payload.data.map((item:unknown) => {
    if (!item || typeof item !== 'object' || !('id' in item) || typeof item.id !== 'string' ||
      !('attributes' in item) || !item.attributes || typeof item.attributes !== 'object') throw new Error('Invalid CoinGecko trade record.');
    const a = item.attributes;
    if (!('block_timestamp' in a) || typeof a.block_timestamp !== 'string' || !Number.isFinite(Date.parse(a.block_timestamp)) ||
      !('tx_hash' in a) || typeof a.tx_hash !== 'string' || !base58.test(a.tx_hash) ||
      !('from_token_address' in a) || typeof a.from_token_address !== 'string' || !base58.test(a.from_token_address) ||
      !('to_token_address' in a) || typeof a.to_token_address !== 'string' || !base58.test(a.to_token_address) ||
      !('is_anomalous' in a) || typeof a.is_anomalous !== 'boolean') throw new Error('Invalid CoinGecko trade record.');
    const dex = 'pool_dex' in a && typeof a.pool_dex === 'string' && /^[a-z0-9_-]{1,80}$/i.test(a.pool_dex) ? a.pool_dex : null;
    const volumeUsd = 'volume_in_usd' in a && typeof a.volume_in_usd === 'string' &&
      /^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(a.volume_in_usd) ? a.volume_in_usd : null;
    return {id:item.id,signature:a.tx_hash,timestamp:a.block_timestamp,fromMint:a.from_token_address,toMint:a.to_token_address,dex,volumeUsd};
  });
  return {trades,cursor:payload.meta.next_cursor as string|null};
}

async function page(address:string,from:string,to:string,cursor:string|null) {
  const url = new URL(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/wallets/${address}/trades`);
  url.searchParams.set('from',String(Math.floor(Date.parse(from)/1000)));
  url.searchParams.set('to',String(Math.floor(Date.parse(to)/1000)));
  url.searchParams.set('per_page',String(PER_PAGE));
  if (cursor) url.searchParams.set('cursor',cursor);
  const response = await fetch(url,{headers:{'x-cg-pro-api-key':process.env.COINGECKO_API_KEY!},signal:AbortSignal.timeout(10000),cache:'no-store'});
  if (!response.ok) throw new Error(`CoinGecko wallet trades unavailable (HTTP ${response.status}).`);
  return parsePage(await response.json());
}

async function load(address:string,period:TradePeriod):Promise<TradeHistory> {
  const {start,end} = tradePeriod(period);
  const windows = tradeWindows(start,end);
  if (windows.length > MAX_WINDOWS) throw new Error('Reporting range exceeds the request budget.');
  let requests = 0;
  let windowsExhausted = 0;
  let windowsCapped = 0;
  let windowsFailed = 0;
  const all:Trade[] = [];
  const windowIssues:{from:string;to:string;status:string}[] = [];
  let nextIndex = 0;
  async function worker() {
    while (nextIndex < windows.length) {
      const window = windows[nextIndex++];
      let cursor:string|null = null;
      const seenCursors = new Set<string>();
      try {
        for (let index=0;index<MAX_PAGES_PER_WINDOW;index++) {
          requests++;
          const result = await page(address,window.from,window.to,cursor);
          all.push(...result.trades);
          cursor = result.cursor;
          if (cursor === null) {windowsExhausted++;break;}
          if (seenCursors.has(cursor)) throw new Error('Repeated CoinGecko cursor.');
          seenCursors.add(cursor);
          if (index === MAX_PAGES_PER_WINDOW-1) {windowsCapped++;windowIssues.push({...window,status:'capped'});}
        }
      } catch {
        windowsFailed++;
        windowIssues.push({...window,status:'failed'});
      }
    }
  }
  await Promise.all([worker(),worker()]);
  if (windowsFailed === windows.length) throw new Error('All CoinGecko trade windows failed.');
  const summary = summarizeTrades(all,start,end);
  const featuredMints = [...new Set([...summary.topTraded,...summary.topReceived,...summary.topSent].map(item=>item.mint))].slice(0,7);
  const eligible = [...new Set(all.filter(t=>Date.parse(t.timestamp)>=Date.parse(start) && Date.parse(t.timestamp)<=Date.parse(end)).flatMap(t=>[t.fromMint,t.toMint]))].filter(m=>m!=='So11111111111111111111111111111111111111112' && m!=='EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v').sort();
  const checkedMints = [...new Set([...featuredMints,...eligible])].slice(0,40);
  const [tokenMetadata,pnl] = await Promise.all([tokenMetadataFor(checkedMints),walletPnl(address,featuredMints)]);
  const insights=recapInsights(all,tokenMetadata,{start,end});
  return {
    period,requestedStart:start,requestedEnd:end,asOf:new Date().toISOString(),
    ...summary,tokenMetadata,pnl,windowIssues,insights,legends:walletLegends(all,{start,end,partial:Boolean(windowsCapped || windowsFailed),insights}),
    observedStart:all.length ? all.map(t=>t.timestamp).sort()[0] : null,
    observedEnd:all.length ? all.map(t=>t.timestamp).sort().at(-1)! : null,
    memeActivity:{classified:checkedMints.filter(m=>tokenMetadata[m]?.category==='meme').length,unknown:checkedMints.filter(m=>tokenMetadata[m]?.category==='unknown').length,checked:checkedMints.length,eligible:eligible.length},
    coverage:{windowsRequested:windows.length,windowsExhausted,windowsCapped,windowsFailed,requests,
      retrieval:windowsCapped || windowsFailed ? 'partial' : 'exhausted',providerHistory:'unknown'},
  };
}

export function getWalletHistory(address:string,period:TradePeriod) {
  if (process.env.COINGECKO_PLAN !== 'pro' || !process.env.COINGECKO_API_KEY)
    throw new Error('CoinGecko Pro is required for trade history.');
  const key = `${address}:${period}`;
  const now = Date.now();
  const existing = cache.get(key);
  if (existing && existing.expires > now) return existing.value;
  if (cache.size >= 100) {
    for (const [itemKey,item] of cache) if (item.expires <= now) cache.delete(itemKey);
    if (cache.size >= 100) cache.delete(cache.keys().next().value!);
  }
  const value = load(address,period).then(result => {
    cache.set(key,{expires:Date.now()+(result.coverage.retrieval === 'partial' ? 30000 : 300000),value:Promise.resolve(result)});
    return result;
  }).catch(error => {cache.delete(key);throw error;});
  cache.set(key,{expires:now+90000,value});
  return value;
}
