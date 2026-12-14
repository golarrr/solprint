// Wallet Legends v1: descriptive labels for indexed pool records, never economic swaps.
const QUOTES = new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v']);
export function walletLegends(records, {start,end,partial,insights}) {
  const unique = new Map();
  for (const row of records) if (Date.parse(row.timestamp)>=Date.parse(start) && Date.parse(row.timestamp)<=Date.parse(end) && !unique.has(row.id)) unique.set(row.id,row);
  const rows=[...unique.values()].sort((a,b)=>a.signature.localeCompare(b.signature)||a.id.localeCompare(b.id));
  const all=new Set(rows.map(r=>r.signature));
  const days=new Set(rows.map(r=>r.timestamp.slice(0,10)));
  const venues=new Set(rows.map(r=>r.dex).filter(Boolean));
  const mints=new Set(rows.flatMap(r=>[r.fromMint,r.toMint]).filter(m=>!QUOTES.has(m)));
  const limit='Indexed pool legs may include routed intermediaries; provider indexing is unknown. A public lookup does not establish ownership.';
  const sample=all.size;
  const examples=(filter)=>[...new Set(rows.filter(filter).map(r=>r.signature))].slice(0,3);
  const status=(qualifies,enough,requiresComplete=false)=> qualifies && !(requiresComplete && partial) ? 'earned' : !enough || partial ? 'insufficient-evidence' : 'not-qualified';
  const qualifyingMemes=insights?.memeMints.filter(m=>m.transactions>=3) ?? [];
  const badges=[
    ...(insights ? [{id:'meme-curator',name:'Meme Museum',status:status(qualifyingMemes.length>=2,insights.unknown===0 && sample>=10),why:`${qualifyingMemes.length} currently classified meme mints appeared in at least 3 distinct signatures each.`,rule:'At least 2 independently mint-verified meme mints, each in 3 or more distinct observed signatures.',sampleSize:sample,signatures:[...new Set(qualifyingMemes.flatMap(m=>m.signatures))].sort().slice(0,3),limitations:`${limit} Categories are current; pool legs do not prove purchases. Unknown mints cannot qualify.`,copy:'A wing of the museum is yours to explore.'}] : []),
    {id:'active-days',name:'Day Tripper',status:status(days.size>=30,sample>=10),why:`${days.size} UTC dates contain observed pool trades.`,rule:'At least 30 distinct UTC days with observed trade signatures in the reporting period.',sampleSize:days.size,signatures:examples(()=>true),limitations:`${limit} This counts trade activity, not all wallet activity; missing records can change the count.`,copy:'You kept showing up.'},
    {id:'century',name:'Century Club',status:status(sample>=100,sample>=10),why:`${sample} distinct trade signatures were observed in CoinGecko pool records.`,rule:'At least 100 distinct trade signatures in the reporting period.',sampleSize:sample,signatures:examples(()=>true),limitations:`${limit} One signature can contain multiple pool legs; missing records may change the count.`,copy:'A hundred signatures made their mark.'},
    {id:'pool-hopper',name:'Pool Hopper',status:status(sample>=10 && venues.size>=3,sample>=10 && rows.every(r=>Boolean(r.dex))),why:`${venues.size} CoinGecko pool DEX identifiers across ${sample} observed trade signatures.`,rule:'At least 10 signatures and 3 distinct pool DEX identifiers.',sampleSize:sample,signatures:examples(r=>Boolean(r.dex)),limitations:`${limit} Pool DEX is not necessarily the app or aggregator.`,copy:'A few pools made the yearbook.'},
    {id:'collector',name:'The Collector',status:status(sample>=10 && mints.size>=10,sample>=10),why:`${mints.size} distinct eligible mints appeared across ${sample} observed trade signatures.`,rule:'At least 10 signatures and 10 distinct mints, excluding wrapped SOL and USDC.',sampleSize:sample,signatures:examples(r=>!QUOTES.has(r.fromMint)||!QUOTES.has(r.toMint)),limitations:`${limit} Other quote assets may be included; this is not NFT collecting or a count of purchases.`,copy:'A constellation of mint addresses.'},
  ];
  return {version:'wallet-legends-v4',period:{start,end},partial,badges,primary:badges.find(b=>b.status==='earned')?.id ?? null};
}
