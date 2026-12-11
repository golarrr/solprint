import 'server-only';
import {requestRpc} from './rpc-failover.mjs';
import {feeFromTransaction,nftFromAsset} from './evidence.mjs';
import {tradePeriod} from './trade-period.mjs';

const cache = new Map<string,{expires:number;value:Promise<Awaited<ReturnType<typeof load>>>}>();
async function fees(address:string,start:string,end:string) {
  const found = new Map<string,number>(); let before:string|undefined; let pages=0; let stopped=false; let missingTime=0; let issue:string|null=null;
  try {
    for (;pages<5;pages++) {
      const result:unknown = await requestRpc('getSignaturesForAddress',[address,{commitment:'finalized',limit:100,...(before?{before}:{})}]);
      if (!Array.isArray(result) || result.length>100) throw new Error('Invalid signature page');
      if (!result.length) {stopped=true;break;}
      for (const row of result) {
        if (!row || typeof row.signature!=='string' || !('blockTime' in row) || (row.blockTime!==null && !Number.isSafeInteger(row.blockTime))) throw new Error('Invalid signature record');
        if (row.blockTime===null) {missingTime++;continue;}
        const time=row.blockTime*1000;
        if (time>=Date.parse(start) && time<=Date.parse(end)) found.set(row.signature,time);
        if (time<Date.parse(start)) stopped=true;
      }
      const next=result[result.length-1].signature;
      if (typeof next!=='string' || next===before) throw new Error('Repeated signature cursor');
      before=next;
      if (stopped || result.length<100) {stopped=true;break;}
    }
  } catch {issue='Signature pagination failed or was rate-limited.';}
  const entries=[...found.keys()]; let index=0;let verified=0;let paid=0;let failed=0;let unavailable=0;let total=0n;
  async function worker() {while(index<entries.length) {const signature=entries[index++];try {
    const tx=await requestRpc('getTransaction',[signature,{encoding:'json',commitment:'finalized',maxSupportedTransactionVersion:0}]);
    const evidence=feeFromTransaction(tx,address); if (!evidence) {unavailable++;continue;}
    verified++;if(evidence.paid) {paid++;total+=evidence.lamports;if(evidence.failed) failed++;}
  } catch {unavailable++;}}}
  await Promise.all([worker(),worker()]);
  return {lamports:total.toString(),sample:entries.length,verified,paid,failed,unavailable,missingTime,pages:Math.min(pages+1,5),capped:!stopped,issue};
}
async function nfts(address:string) {
  const key=process.env.HELIUS_API_KEY;
  if (!key) return {status:'unavailable',reason:'Helius is not configured.',regular:0,compressed:0,pages:0};
  const assets=new Map<string,boolean>();let pages=0;let exhausted=false;
  try {for (let page=1;page<=10;page++) {
    const response=await fetch(`https://mainnet.helius-rpc.com/?api-key=${encodeURIComponent(key)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getAssetsByOwner',params:{ownerAddress:address,page,limit:100}}),signal:AbortSignal.timeout(10000),cache:'no-store'});
    if (!response.ok) throw new Error('DAS unavailable');
    const body:unknown=await response.json();
    if (!body || typeof body!=='object' || !('result' in body) || !body.result || typeof body.result!=='object' || !('items' in body.result) || !Array.isArray(body.result.items) || body.result.items.length>100) throw new Error('Invalid DAS response');
    pages++; for(const item of body.result.items) {if (!item || typeof item!=='object' || typeof item.id!=='string' || typeof item.interface!=='string' || !item.ownership || typeof item.ownership.owner!=='string') throw new Error('Invalid DAS asset'); const nft=nftFromAsset(item,address);if(nft) assets.set(nft.id,nft.compressed);}
    if(body.result.items.length<100) {exhausted=true;break;}
  }
  } catch {return {status:'partial',reason:'DAS request failed, was rate-limited, or returned invalid data.',regular:[...assets.values()].filter(x=>!x).length,compressed:[...assets.values()].filter(Boolean).length,pages};}
  return {status:exhausted?'exhausted':'partial',reason:exhausted?'Provider indexing and changes during pagination may affect this snapshot.':'Ten-page request budget reached.',regular:[...assets.values()].filter(x=>!x).length,compressed:[...assets.values()].filter(Boolean).length,pages};
}
async function load(address:string) {const {start,end}=tradePeriod('oneyear'); const [fee,nft]=await Promise.all([fees(address,start,end),nfts(address)]);return {start,end,asOf:new Date().toISOString(),fee,nft};}
export function getWalletEvidence(address:string) {const now=Date.now();const existing=cache.get(address);if(existing && existing.expires>now)return existing.value;const value=load(address).catch(e=>{cache.delete(address);throw e;});cache.set(address,{expires:now+30000,value});if(cache.size>100)cache.delete(cache.keys().next().value!);return value;}
