export function formatAmount(raw: string, decimals: number): string;
export function formatDisplayAmount(raw:string,decimals:number):string;
export function formatUsdPrice(value:string|null):string|null;
export function compareHoldingValue(a:{amountRaw:string;decimals:number;priceUsd:string},b:{amountRaw:string;decimals:number;priceUsd:string}):number;
export function holdingValueOverOneDollar(token:{amountRaw:string;decimals:number;priceUsd:string|null}):boolean;
export function formatUsdEstimate(raw:string,decimals:number,priceUsd:string|null):string|null;
export function usdCents(value:string|null):bigint|null;
export function formatUsdCents(cents:bigint):string;
