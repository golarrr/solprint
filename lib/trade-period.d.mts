export type TradePeriod = 'week' | 'month' | 'year';
export function tradePeriod(period: TradePeriod, now?: Date): {start:string;end:string};
export function tradeWindows(start:string, end:string): {from:string;to:string}[];
export type ObservedTrade = {id:string;signature:string;timestamp:string;fromMint:string;toMint:string;dex?:string|null;volumeUsd?:string|null};
export function summarizeTrades(
  records:ObservedTrade[], start:string, end:string,
): {
  records:number;transactions:number;activeDaysUtc:number;distinctMintsInTradeLegs:number;
  busiestHourUtc:{hour:number;records:number}|null;recent:ObservedTrade[];
  dailyActivity:{date:string;transactions:number}[];
  topTraded:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topReceived:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topSent:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topVenues:{dex:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
};
