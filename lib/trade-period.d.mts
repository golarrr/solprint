export type TradePeriod = 'week' | '30days' | 'month' | 'year' | 'oneyear';
export function tradePeriod(period: TradePeriod, now?: Date): {start:string;end:string};
export function tradeWindows(start:string, end:string): {from:string;to:string}[];
export type ObservedTrade = {id:string;signature:string;timestamp:string;fromMint:string;toMint:string;dex?:string|null;volumeUsd?:string|null};
export function summarizeTrades(
  records:ObservedTrade[], start:string, end:string,
): {
  records:number;transactions:number;activeDaysUtc:number;distinctMintsInTradeLegs:number;
  busiestHourUtc:{hour:number;transactions:number}|null;recent:ObservedTrade[];
  dailyActivity:{date:string;transactions:number}[];
  topTraded:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topReceived:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topSent:{mint:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
  topVenues:{dex:string;transactions:number;volumeUsd:string|null;pricedRecords:number;records:number}[];
};
