import type {RecapInsights} from './recap-insights.mjs';
import type {ObservedTrade} from './trade-period.mjs';
export type Legend = {id:string;name:string;status:'earned'|'insufficient-evidence'|'not-qualified';why:string;rule:string;sampleSize:number;signatures:string[];limitations:string;copy:string};
export type Legends = {version:string;period:{start:string;end:string};partial:boolean;badges:Legend[];primary:string|null};
export function walletLegends(records:ObservedTrade[], options:{start:string;end:string;partial:boolean;insights?:RecapInsights}):Legends;

export function withDustLegend(legends:Legends,wallet:{tokens:{mint:string;amountRaw:string;decimals:number;priceUsd:string|null}[];tokenCount:number;tokenIssue:string|null;pricedTokenLimit:number;asOf:string}|null):Legends;
