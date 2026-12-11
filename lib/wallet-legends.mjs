// Wallet Legends v1: descriptive labels for indexed pool records, never economic swaps.
const QUOTES = new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v']);
export function walletLegends(records, {start,end,partial,insights}) {
  const unique = new Map();
  for (const row of records) if (Date.parse(row.timestamp)>=Date.parse(start) && Date.parse(row.timestamp)<=Date.parse(end) && !unique.has(row.id)) unique.set(row.id,row);
  const rows=[...unique.values()].sort((a,b)=>a.signature.localeCompare(b.signature)||a.id.localeCompare(b.id));
  const all=new Set(rows.map(r=>r.signature));
  const night=new Set(rows.filter(r=>{const h=new Date(r.timestamp).getUTCHours();return h>=0 && h<6;}).map(r=>r.signature));
  const venues=new Set(rows.map(r=>r.dex).filter(Boolean));
  const mints=new Set(rows.flatMap(r=>[r.fromMint,r.toMint]).filter(m=>!QUOTES.has(m)));
  const limit='Indexed pool legs may include routed intermediaries; provider indexing is unknown. A public lookup does not establish ownership.';
  const sample=all.size;
  const examples=(filter)=>[...new Set(rows.filter(filter).map(r=>r.signature))].slice(0,3);
  const status=(qualifies,enough,requiresComplete=false)=> qualifies && !(requiresComplete && partial) ? 'earned' : !enough || partial ? 'insufficient-evidence' : 'not-qualified';
  const qualifyingMemes=insights?.memeMints.filter(m=>m.transactions>=3) ?? [];
  const badges=[
    ...(insights ? [{id:'meme-curator',name:'Meme Museum',status:status(qualifyingMemes.length>=2,insights.unknown===0 && sample>=10),why:`${qualifyingMemes.length} currently classified meme mints appeared in at least 3 distinct signatures each.`,rule:'At least 2 independently mint-verified meme mints, each in 3 or more distinct observed signatures.',sampleSize:sample,signatures:[...new Set(qualifyingMemes.flatMap(m=>m.signatures))].sort().slice(0,3),limitations:`${limit} Categories are current; pool legs do not prove purchases. Unknown mints cannot qualify.`,copy:'A wing of the museum is yours to explore.'}] : []),
    {id:'night-shift',name:'Night Shift',status:status(sample>=10 && night.size>=5 && night.size/sample>=0.4,sample>=10,true),why:`${night.size} of ${sample} observed trade signatures appeared between 00:00 and 06:00 UTC.`,rule:'At least 10 signatures, with at least 5 and 40% in 00:00–06:00 UTC; retrieval must not be partial.',sampleSize:sample,signatures:examples(r=>new Date(r.timestamp).getUTCHours()<6),limitations:`${limit} Missing indexed records can change the share.`,copy:'The UTC after-hours edition.'},
    {id:'pool-hopper',name:'Pool Hopper',status:status(sample>=10 && venues.size>=3,sample>=10 && rows.every(r=>Boolean(r.dex))),why:`${venues.size} CoinGecko pool DEX identifiers across ${sample} observed trade signatures.`,rule:'At least 10 signatures and 3 distinct pool DEX identifiers.',sampleSize:sample,signatures:examples(r=>Boolean(r.dex)),limitations:`${limit} Pool DEX is not necessarily the app or aggregator.`,copy:'A few pools made the yearbook.'},
    {id:'collector',name:'The Collector',status:status(sample>=10 && mints.size>=10,sample>=10),why:`${mints.size} distinct eligible mints appeared across ${sample} observed trade signatures.`,rule:'At least 10 signatures and 10 distinct mints, excluding wrapped SOL and USDC.',sampleSize:sample,signatures:examples(r=>!QUOTES.has(r.fromMint)||!QUOTES.has(r.toMint)),limitations:`${limit} Other quote assets may be included; this is not NFT collecting or a count of purchases.`,copy:'A constellation of mint addresses.'},
  ];
  return {version:'wallet-legends-v2',period:{start,end},partial,badges,primary:badges.find(b=>b.status==='earned')?.id ?? null};
}
