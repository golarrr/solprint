import {NextResponse} from 'next/server';
import {isSolanaAddress} from '../../../../../lib/address.mjs';
import {getWalletEvidence} from '../../../../../lib/wallet-evidence';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{address:string}>}) {const {address}=await params;if(!isSolanaAddress(address))return NextResponse.json({error:'Invalid Solana address.'},{status:400});try{return NextResponse.json(await getWalletEvidence(address),{headers:{'Cache-Control':'no-store'}});}catch{return NextResponse.json({error:'Evidence unavailable.'},{status:503});}}
