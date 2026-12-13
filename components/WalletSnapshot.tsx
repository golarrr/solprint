'use client';
import {useState} from 'react';
import type {WalletOverview} from '../lib/live-wallet';
import {compareHoldingValue,formatDisplayAmount,formatUsdEstimate,holdingValueOverOneDollar} from '../lib/amount.mjs';
import TokenAvatar from './TokenAvatar';
export default function WalletSnapshot({wallet,address,saved}:{wallet:WalletOverview|null;address:string;saved:boolean}) {
 const [visible,setVisible]=useState(false);
 const tokens=wallet?.tokens.filter((t):t is typeof t & {priceUsd:string}=>t.priceUsd!==null && holdingValueOverOneDollar(t)).sort((a,b)=>compareHoldingValue(a,b)||a.mint.localeCompare(b.mint)).slice(0,3)??[];
 return <section className="wallet-snapshot"><div className="snapshot-head"><div><span>CURRENT WALLET / SNAPSHOT</span><h2>Meanwhile, today.</h2></div><button type="button" onClick={()=>setVisible(!visible)} aria-pressed={visible}>{visible?'Hide balances':'Show balances'}</button></div>
 {!wallet ? <p>Wallet snapshot unavailable. Your recap is still ready.</p> : <><p>{saved?'Saved snapshot':'Snapshot'} as of {new Date(wallet.asOf).toUTCString()} · Solana RPC + CoinGecko</p><div className="snapshot-sol"><strong>{visible?formatDisplayAmount(wallet.lamports,9): '••••'}</strong><span>SOL</span></div><div className="snapshot-tokens">{tokens.map(t=><div key={t.mint}><TokenAvatar imageUrl={t.imageUrl} label={t.symbol||'?'} size={32}/><span>{t.symbol||'Unknown token'}</span><strong>{visible?formatUsdEstimate(t.amountRaw,t.decimals,t.priceUsd):'••••'}</strong></div>)}{!tokens.length && <p>{wallet.tokenIssue ? 'Holdings are unavailable or unpriced.' : 'No priced holdings above $1 among checked mints.'}</p>}</div><small>{wallet.tokens.length} of {wallet.tokenCount} nonzero mints checked; higher-value or unpriced holdings may be omitted. Current values aren’t year-long holdings.</small></>}
 <a href={`/wallet/${encodeURIComponent(address)}`}>Explore wallet ↗</a></section>;
}
