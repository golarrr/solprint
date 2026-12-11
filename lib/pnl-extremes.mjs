// Compare signed provider decimal strings without rounding or floating-point conversion.
function compareDecimal(a,b) {
 const parse=x=>{const negative=x.startsWith('-');const [whole,fraction='']=(negative?x.slice(1):x).split('.');return {negative,whole,fraction};};
 const x=parse(a),y=parse(b),scale=Math.max(x.fraction.length,y.fraction.length);
 const integer=v=>BigInt(v.whole+v.fraction.padEnd(scale,'0'))*(v.negative?-1n:1n);
 const left=integer(x),right=integer(y);return left<right?-1:left>right?1:0;
}
export function pnlExtremes(rows) {
 const valid=rows.filter(row=>typeof row.realized==='string' && /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(row.realized));
 const sorted=[...valid].sort((a,b)=>compareDecimal(a.realized,b.realized)||a.mint.localeCompare(b.mint));
 const first=sorted[0],last=sorted.at(-1);
 return {loss:first && compareDecimal(first.realized,'0')<0?first:null,profit:last && compareDecimal(last.realized,'0')>0?last:null};
}
