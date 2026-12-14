// Wallet Legends v1: descriptive labels for indexed pool records, never economic swaps.
const QUOTES = new Set(['So11111111111111111111111111111111111111112','EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v']);
export function walletLegends(records, {start,end,partial}) {
  const unique = new Map();
  for (const row of records) if (Date.parse(row.timestamp)>=Date.parse(start) && Date.parse(row.timestamp)<=Date.parse(end) && !unique.has(row.id)) unique.set(row.id,row);
  const rows=[...unique.values()].sort((a,b)=>a.signature.localeCompare(b.signature)||a.id.localeCompare(b.id));
  const all=new Set(rows.map(r=>r.signature));
  const days=new Set(rows.map(r=>r.timestamp.slice(0,10)));
  const venues=new Set(rows.map(r=>r.dex).filter(Boolean));
  const limit='Some trades may be missing; routed trades can include intermediary pool legs.';
  const sample=all.size;
  const examples=(filter)=>[...new Set(rows.filter(filter).map(r=>r.signature))].slice(0,3);
  const status=(qualifies,enough,requiresComplete=false)=> qualifies && !(requiresComplete && partial) ? 'earned' : !enough || partial ? 'insufficient-evidence' : 'not-qualified';
  const pumpRows=rows.filter(r=>r.dex==='pump-fun' || r.dex==='pumpswap');
  const pumpCount=new Set(pumpRows.map(r=>r.signature)).size;
  const badges=[
    {id:'trencher',name:'Trencher',status:status(pumpCount>=25,sample>=10 && rows.every(r=>Boolean(r.dex))),why:`${pumpCount} distinct observed transactions involved Pump.fun or PumpSwap pools.`,rule:'At least 25 distinct transactions involving Pump.fun or PumpSwap pool venues.',sampleSize:pumpCount,signatures:examples(r=>r.dex==='pump-fun'||r.dex==='pumpswap'),limitations:`${limit} The pool venue does not prove which app was used.`,copy:'You found your way to the trenches.'},
    {id:'active-days',name:'Day Tripper',status:status(days.size>=30,sample>=10),why:`${days.size} UTC dates contain observed pool trades.`,rule:'At least 30 distinct UTC days with observed trades.',sampleSize:days.size,signatures:examples(()=>true),limitations:`${limit} This counts trade activity, not all wallet activity; missing records can change the count.`,copy:'You kept showing up.'},
    {id:'century',name:'Century Club',status:status(sample>=100,sample>=10),why:`${sample} distinct transactions were observed in CoinGecko pool records.`,rule:'At least 100 distinct observed transactions in the reporting period.',sampleSize:sample,signatures:examples(()=>true),limitations:`${limit} One signature can contain multiple pool legs; missing records may change the count.`,copy:'A hundred transactions made their mark.'},
    {id:'pool-hopper',name:'Pool Hopper',status:status(sample>=10 && venues.size>=3,sample>=10 && rows.every(r=>Boolean(r.dex))),why:`${venues.size} CoinGecko pool DEX identifiers across ${sample} observed transactions.`,rule:'At least 10 observed transactions and 3 distinct pool DEX identifiers.',sampleSize:sample,signatures:examples(r=>Boolean(r.dex)),limitations:`${limit} Pool DEX is not necessarily the app or aggregator.`,copy:'A few pools made the yearbook.'},
    {id:'dust-collector',name:'Dust Collector',status:'insufficient-evidence',why:'Current holdings are not available yet.',rule:'At least 10 currently held token mints, each worth more than $0 and less than $1.',sampleSize:0,signatures:[],limitations:'Current balances and prices are a separate snapshot, not a historical trade result.',copy:'A pocketful of tiny treasures.'},
  ];
  return {version:'wallet-legends-v5',period:{start,end},partial,badges,primary:badges.find(b=>b.status==='earned')?.id ?? null};
}

// Count only priced, positive holdings whose total position value is strictly below $1.
export function withDustLegend(legends, wallet) {
  if (legends.version==='wallet-legends-v4') {
    const badges=legends.badges.map(b=>b.id==='meme-curator'?{...b,id:'trencher',name:'Trencher',status:'insufficient-evidence',why:'Refresh this recap to check Pump.fun and PumpSwap activity.',rule:'At least 25 distinct transactions involving Pump.fun or PumpSwap pools.',sampleSize:0,signatures:[],limitations:'Older saved recaps do not contain enough venue evidence for this badge.',copy:'You found your way to the trenches.'}:b.id==='collector'?{...b,id:'dust-collector',name:'Dust Collector',status:'insufficient-evidence',why:'Current holdings are not available yet.',rule:'At least 10 currently held token mints worth more than $0 and less than $1 each.',sampleSize:0,signatures:[],limitations:'Current balances and prices are a separate snapshot.',copy:'A pocketful of tiny treasures.'}:b);
    legends={...legends,badges,version:'wallet-legends-v5',primary:badges.find(b=>b.status==='earned')?.id ?? null};
  }
  if (!wallet) return legends;
  let count=0,unknown=0;
  for (const token of wallet.tokens) {
    if (QUOTES.has(token.mint)) continue;
    if (!/^\d+$/.test(token.amountRaw) || !Number.isInteger(token.decimals) || token.decimals<0 || token.decimals>255 || typeof token.priceUsd!=='string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(token.priceUsd)) {unknown++;continue;}
    const [whole,fraction='']=token.priceUsd.split('.');
    const numerator=BigInt(token.amountRaw)*BigInt(whole+fraction);
    if (numerator===0n) {unknown++;continue;}
    if (numerator<10n**BigInt(token.decimals+fraction.length)) count++;
  }
  const incomplete=Boolean(wallet.tokenIssue)||wallet.tokenCount>wallet.tokens.length||unknown>0;
  const badges=legends.badges.map(b=>b.id!=='dust-collector'?b:{...b,status:count>=10?'earned':incomplete?'insufficient-evidence':'not-qualified',sampleSize:count,why:`${count} checked holdings are worth more than $0 and less than $1 each.`,limitations:`Current snapshot as of ${wallet.asOf}. Up to ${wallet.pricedTokenLimit} mints are price-checked; unpriced and unchecked tokens are excluded. Values can change.`});
  return {...legends,badges,primary:badges.find(b=>b.status==='earned')?.id ?? null};
}
