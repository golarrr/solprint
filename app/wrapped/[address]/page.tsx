import {notFound} from 'next/navigation';
import {isSolanaAddress} from '../../../lib/address.mjs';
import WrappedView from '../../../components/WrappedView';
import type {TradePeriod} from '../../../lib/trade-period.mjs';

export default async function WrappedPage({params,searchParams}:{
  params:Promise<{address:string}>;
  searchParams:Promise<{period?:string}>;
}) {
  const {address} = await params;
  if (!isSolanaAddress(address)) notFound();
  const {period} = await searchParams;
  const selected:TradePeriod = period === 'month' || period === 'year' ? period : 'week';
  return <WrappedView address={address} period={selected}/>;
}
