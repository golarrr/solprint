import {notFound} from 'next/navigation';
import {isSolanaAddress} from '../../../lib/address.mjs';
import WrappedView from '../../../components/WrappedView';
import './wrapped.css';

export default async function WrappedPage({params,searchParams}:{params:Promise<{address:string}>;searchParams:Promise<{saved?:string}>}) {
  const {address} = await params;
  if (!isSolanaAddress(address)) notFound();
  const {saved}=await searchParams;
  return <WrappedView address={address} period="oneyear" replay={saved==='1'}/>;
}
