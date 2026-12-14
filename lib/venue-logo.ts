/** Official site icons for known CoinGecko pool IDs. Unknown IDs use initials. */
const logos:Record<string,string> = {
  'pump-fun':'https://pump.fun/favicon.ico',
  'pumpswap':'https://pump.fun/favicon.ico',
  'orca':'https://www.orca.so/favicon.ico',
  'meteora':'https://www.meteora.ag/favicon.ico',
  'raydium':'https://raydium.io/favicon.ico',
  'raydium-clmm':'https://raydium.io/favicon.ico',
};
export function venueLogo(id:string):string|null {
  return logos[id.toLowerCase().replaceAll('_','-')] ?? null;
}
