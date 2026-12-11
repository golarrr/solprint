import {usdCents,formatUsdCents} from './amount.mjs';

const DAY = 86400000;
const WINDOW = 29 * DAY;
const QUOTE_MINTS = new Set([
  'So11111111111111111111111111111111111111112',
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
]);

export function tradePeriod(period, now = new Date()) {
  if (Number.isNaN(now.getTime())) throw new Error('Invalid date.');
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const today = Date.UTC(year,month,now.getUTCDate());
  const start = period === 'week' ? today - 6 * DAY :
    period === '30days' ? today - 30 * DAY :
    period === 'month' ? Date.UTC(year,month,1) :
    period === 'year' ? Date.UTC(year,0,1) :
    period === 'oneyear' ? Date.UTC(year - 1,month,now.getUTCDate()) : NaN;
  if (!Number.isFinite(start)) throw new Error('Invalid reporting period.');
  return {start:new Date(start).toISOString(),end:new Date(period === '30days' || period === 'oneyear' ? today - 1 : now.getTime()).toISOString()};
}

export function tradeWindows(start, end) {
  const from = Date.parse(start);
  const to = Date.parse(end);
  if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from) throw new Error('Invalid reporting range.');
  const windows = [];
  for (let cursor = from; cursor < to;) {
    const next = Math.min(cursor + WINDOW,to);
    windows.push({from:new Date(cursor).toISOString(),to:new Date(next).toISOString()});
    cursor = next;
  }
  return windows;
}

export function summarizeTrades(records, start, end) {
  const unique = new Map();
  for (const item of records) {
    const time = Date.parse(item.timestamp);
    if (time >= Date.parse(start) && time <= Date.parse(end) && !unique.has(item.id)) unique.set(item.id,item);
  }
  const trades = [...unique.values()].sort((a,b)=>Date.parse(b.timestamp)-Date.parse(a.timestamp));
  const signatures = new Set(trades.map(item=>item.signature));
  const days = new Set(trades.map(item=>item.timestamp.slice(0,10)));
  const mints = new Set(trades.flatMap(item=>[item.fromMint,item.toMint]));
  const hours = Array.from({length:24},()=>new Set());
  const traded = new Map();
  const received = new Map();
  const sent = new Map();
  const venues = new Map();
  const daily = new Map();
  for (const trade of trades) hours[new Date(trade.timestamp).getUTCHours()].add(trade.signature);
  function add(map,id,trade) {
    if (!map.has(id)) map.set(id,{signatures:new Set(),cents:0n,records:0,pricedRecords:0,smallPositive:false});
    const entry = map.get(id);
    entry.signatures.add(trade.signature);
    entry.records++;
    const cents = usdCents(trade.volumeUsd);
    if (cents !== null) {
      entry.cents += cents;
      entry.pricedRecords++;
      if (cents === 0n && trade.volumeUsd && !/^0(?:\.0+)?$/.test(trade.volumeUsd)) entry.smallPositive=true;
    }
  }
  for (const trade of trades) {
    const day = trade.timestamp.slice(0,10);
    if (!daily.has(day)) daily.set(day,new Set());
    daily.get(day).add(trade.signature);
    for (const mint of new Set([trade.fromMint,trade.toMint])) {
      if (!QUOTE_MINTS.has(mint)) add(traded,mint,trade);
    }
    if (!QUOTE_MINTS.has(trade.toMint)) add(received,trade.toMint,trade);
    if (!QUOTE_MINTS.has(trade.fromMint)) add(sent,trade.fromMint,trade);
    if (trade.dex) add(venues,trade.dex,trade);
  }
  const ranked = map => [...map].map(([id,entry])=>({
    id,count:entry.signatures.size,
    volumeUsd:entry.pricedRecords ? entry.cents === 0n && entry.smallPositive ? '<$0.01' : formatUsdCents(entry.cents) : null,
    pricedRecords:entry.pricedRecords,records:entry.records,
  }))
    .sort((a,b)=>b.count-a.count || a.id.localeCompare(b.id)).slice(0,3);
  const busiest = Math.max(...hours.map(hour=>hour.size));
  return {
    records:trades.length,transactions:signatures.size,activeDaysUtc:days.size,
    distinctMintsInTradeLegs:mints.size,
    busiestHourUtc:busiest ? {hour:hours.findIndex(hour=>hour.size===busiest),transactions:busiest} : null,
    recent:trades.slice(0,8),
    dailyActivity:[...daily].map(([date,tx])=>({date,transactions:tx.size})).sort((a,b)=>a.date.localeCompare(b.date)),
    topTraded:ranked(traded).map(item=>({mint:item.id,transactions:item.count,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records})),
    topReceived:ranked(received).map(item=>({mint:item.id,transactions:item.count,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records})),
    topSent:ranked(sent).map(item=>({mint:item.id,transactions:item.count,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records})),
    topVenues:ranked(venues).map(item=>({dex:item.id,transactions:item.count,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records})),
  };
}
