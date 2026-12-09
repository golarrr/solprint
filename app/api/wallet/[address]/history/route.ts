import {NextResponse} from 'next/server';
import {isSolanaAddress} from '../../../../../lib/address.mjs';
import {getWalletHistory} from '../../../../../lib/wallet-history';
import type {TradePeriod} from '../../../../../lib/trade-period.mjs';

export const dynamic = 'force-dynamic';
export async function GET(request:Request,{params}:{params:Promise<{address:string}>}) {
  const {address} = await params;
  if (!isSolanaAddress(address)) return NextResponse.json({error:'Enter a valid Solana public address.'},{status:400});
  const period = new URL(request.url).searchParams.get('period');
  if (period !== 'week' && period !== 'month' && period !== 'year')
    return NextResponse.json({error:'Choose week, month or year.'},{status:400});
  try {
    return NextResponse.json(await getWalletHistory(address,period as TradePeriod),{headers:{'Cache-Control':'no-store'}});
  } catch {
    return NextResponse.json({error:'Trade history is unavailable. Check the CoinGecko Pro configuration and try again.'},{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
