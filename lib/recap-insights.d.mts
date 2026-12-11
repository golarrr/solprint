import type {ObservedTrade} from './trade-period.mjs';
type CategoryCount={meme:number;rwa:number;unknown:number;total:number};
export type RecapInsights={categories:{meme:number;rwa:number};memeMints:{mint:string;transactions:number;signatures:string[]}[];first:CategoryCount;second:CategoryCount;midpoint:string;eligible:number;unknown:number};
export function recapInsights(records:ObservedTrade[],metadata:Record<string,{category:string}>,options:{start:string;end:string}):RecapInsights;
