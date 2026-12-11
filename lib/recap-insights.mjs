const QUOTES=new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v']);
export function recapInsights(records,metadata,{start,end}) {
 const unique=new Map();for(const r of records)if(Date.parse(r.timestamp)>=Date.parse(start)&&Date.parse(r.timestamp)<=Date.parse(end)&&!unique.has(r.id))unique.set(r.id,r);
 const all=new Map(),halves=[new Map(),new Map()];const midpoint=Date.parse(start)+(Date.parse(end)-Date.parse(start)+1)/2;
 for(const r of unique.values())for(const mint of new Set([r.fromMint,r.toMint])) {
  if(QUOTES.has(mint))continue;
  if(!all.has(mint))all.set(mint,new Set());all.get(mint).add(r.signature);
  const half=halves[Date.parse(r.timestamp)<midpoint?0:1];if(!half.has(mint))half.set(mint,new Set());half.get(mint).add(r.signature);
 }
 const category=mint=>metadata[mint]?.category==='meme'?'meme':metadata[mint]?.category==='rwa'?'rwa':'unknown';
 const summarize=map=>{const result={meme:0,rwa:0,unknown:0,total:map.size};for(const mint of map.keys())result[category(mint)]++;return result;};
 const memeMints=[...all].filter(([mint])=>category(mint)==='meme').map(([mint,sigs])=>({mint,transactions:sigs.size,signatures:[...sigs].sort().slice(0,3)})).sort((a,b)=>b.transactions-a.transactions||a.mint.localeCompare(b.mint));
 const categorySignatures={meme:new Set(),rwa:new Set()};
 for (const [mint,sigs] of all) {const kind=category(mint);if(kind!=='unknown')for(const sig of sigs)categorySignatures[kind].add(sig);}
 return {categories:{meme:categorySignatures.meme.size,rwa:categorySignatures.rwa.size},memeMints,first:summarize(halves[0]),second:summarize(halves[1]),midpoint:new Date(midpoint).toISOString(),eligible:all.size,unknown:[...all.keys()].filter(m=>category(m)==='unknown').length};
}
