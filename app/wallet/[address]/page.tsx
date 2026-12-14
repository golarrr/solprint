import {redirect} from 'next/navigation';

export default async function WalletPage({params}:{params:Promise<{address:string}>}) {
  const {address}=await params;
  redirect(`/wrapped/${encodeURIComponent(address)}?period=oneyear`);
}
