import { NextResponse } from 'next/server';
import { isSolanaAddress } from '../../../../lib/address.mjs';
import { getWalletOverview } from '../../../../lib/live-wallet';
export const dynamic = 'force-dynamic';
export async function GET(_request: Request, {params}:{params:Promise<{address:string}>}) {
 const {address}=await params;
 if (!isSolanaAddress(address)) return NextResponse.json({error:'Enter a valid Solana public address.'},{status:400});
 try {return NextResponse.json(await getWalletOverview(address),{headers:{'Cache-Control':'no-store'}});}
 catch (error) {return NextResponse.json({error:error instanceof Error ? error.message : 'Wallet lookup failed.'},{status:502,headers:{'Cache-Control':'no-store'}});}
}
