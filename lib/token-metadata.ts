import 'server-only';
import {categoryFromCoin} from './classify-token.mjs';

export type TokenMetadata = {
  name:string|null;
  symbol:string|null;
  imageUrl:string|null;
  category:'meme'|'rwa'|'unknown';
  categorySource:string|null;
  listing:'verified'|'unverified';
  coinId:string|null;
  categories:string[];
};
const cache = new Map<string,{expires:number;value:Promise<TokenMetadata>}>();
const allowedHosts = new Set(['coin-images.coingecko.com','assets.coingecko.com','assets.geckoterminal.com']);
const fallback:TokenMetadata = {name:null,symbol:null,imageUrl:null,category:'unknown',categorySource:null,listing:'unverified',coinId:null,categories:[]};

function safeImage(value:unknown) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && allowedHosts.has(url.hostname) ? url.toString() : null;
  } catch {return null;}
}

async function fetchMetadata(mint:string):Promise<TokenMetadata> {
  const key = process.env.COINGECKO_API_KEY;
  if (process.env.COINGECKO_PLAN !== 'pro' || !key) return fallback;
  const header = {'x-cg-pro-api-key':key};
  const info = await fetch(`https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/${mint}/info`,{
    headers:header,signal:AbortSignal.timeout(8000),next:{revalidate:3600},
  });
  if (!info.ok) return fallback;
  const payload:unknown = await info.json();
  if (!payload || typeof payload !== 'object' || !('data' in payload) || !payload.data ||
    typeof payload.data !== 'object' || !('attributes' in payload.data) || !payload.data.attributes ||
    typeof payload.data.attributes !== 'object') return fallback;
  const a = payload.data.attributes;
  if (!('address' in a) || a.address !== mint) return fallback;
  if ('is_nsfw' in a && a.is_nsfw === true) return fallback;
  const metadata:TokenMetadata = {
    name:'name' in a && typeof a.name === 'string' ? a.name.slice(0,80) : null,
    symbol:'symbol' in a && typeof a.symbol === 'string' ? a.symbol.slice(0,20) : null,
    imageUrl:'gt_verified' in a && a.gt_verified === true && 'is_nsfw' in a && a.is_nsfw === false &&
      'image_url' in a ? safeImage(a.image_url) : null,
    category:'unknown',categorySource:null,listing:'unverified',coinId:null,categories:[],
  };
  if (!('coingecko_coin_id' in a) || typeof a.coingecko_coin_id !== 'string' ||
    !/^[a-z0-9-]{1,120}$/.test(a.coingecko_coin_id)) return metadata;
  let details:unknown;
  try {
    const coin = await fetch(`https://pro-api.coingecko.com/api/v3/coins/${a.coingecko_coin_id}?localization=false&tickers=false&market_data=false`,{
      headers:header,signal:AbortSignal.timeout(8000),next:{revalidate:3600},
    });
    if (!coin.ok) return metadata;
    details = await coin.json();
  } catch {return metadata;}
  if (!details || typeof details !== 'object' || !('platforms' in details) || !details.platforms ||
    typeof details.platforms !== 'object' || !('solana' in details.platforms) || details.platforms.solana !== mint) return metadata;
  const listing:TokenMetadata = {
    ...metadata,listing:'verified',coinId:a.coingecko_coin_id,
    imageUrl:metadata.imageUrl ?? ('image' in details && details.image && typeof details.image === 'object' && 'small' in details.image ? safeImage(details.image.small) : null),
    categories:'categories' in details && Array.isArray(details.categories) ?
      details.categories.filter((category:unknown):category is string=>typeof category === 'string').slice(0,5).map(category=>category.slice(0,80)) : [],
  };
  const category = categoryFromCoin(details,mint);
  return category === 'unknown' ? listing : {...listing,category,categorySource:'CoinGecko coin category; verified Solana mint'};
}

export async function tokenMetadataFor(mints:string[]) {
  const items:Record<string,TokenMetadata> = {};
  let index = 0;
  async function worker() {
    while (index < mints.length) {
      const mint = mints[index++];
      const now = Date.now();
      let existing = cache.get(mint);
      if (!existing || existing.expires <= now) {
        const value = fetchMetadata(mint).catch(()=>fallback).then(result=>{
          if (!result.name) cache.set(mint,{expires:Date.now()+60000,value:Promise.resolve(result)});
          return result;
        });
        existing = {expires:now+3600000,value};
        cache.set(mint,existing);
        if (cache.size > 500) cache.delete(cache.keys().next().value!);
      }
      items[mint] = await existing.value;
    }
  }
  await Promise.all([worker(),worker()]);
  return items;
}
