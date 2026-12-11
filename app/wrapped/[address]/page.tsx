import {notFound} from 'next/navigation';
import {isSolanaAddress} from '../../../lib/address.mjs';
import WrappedView from '../../../components/WrappedView';
import RecapAudio from '../../../components/RecapAudio';
import './wrapped.css';

export default async function WrappedPage({params}:{params:Promise<{address:string}>}) {
  const {address} = await params;
  if (!isSolanaAddress(address)) notFound();
  return <><RecapAudio/><WrappedView address={address} period="oneyear"/></>;
}
