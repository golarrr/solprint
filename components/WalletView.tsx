'use client';
import EvidenceView from './EvidenceView';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type {WalletOverview} from '../lib/live-wallet';
import {compareHoldingValue,formatDisplayAmount,formatUsdEstimate,holdingValueOverOneDollar} from '../lib/amount.mjs';
import TradeHistoryView from './TradeHistoryView';
import TokenAvatar from './TokenAvatar';
import GekkoLoading from './GekkoLoading';

export default function WalletView({address}:{address:string}) {
  const [data,setData] = useState<WalletOverview|null>(null);
  const [error,setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/wallet/${encodeURIComponent(address)}`,{signal:controller.signal})
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Wallet lookup failed.');
        setData(body);
      })
      .catch(cause => {if (cause.name !== 'AbortError') setError(cause.message);});
    return () => controller.abort();
  },[address]);

  const priced = data?.tokens.filter((token):token is typeof token & {priceUsd:string}=>token.priceUsd !== null && holdingValueOverOneDollar(token))
    .sort((a,b)=>compareHoldingValue(a,b) || a.mint.localeCompare(b.mint)).slice(0,5) ?? [];

  return <div className="wallet-shell">
    <header className="wallet-header"><Link className="wallet-logo" href="/" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110} priority /></Link><span className="wallet-header-context">READ-ONLY / SOLANA MAINNET</span><Link className="wallet-back" href="/">New lookup <span aria-hidden="true">↗</span></Link></header>
    <main className="wallet-page">
      <div className="wallet-intro">
        <div><h1>Inside the<br /><span>address.</span></h1><p>Current holdings and observed trades. No signature required.</p></div>
        <div className="wallet-address-panel"><span>PUBLIC ADDRESS / LOOKUP</span><p className="wallet-address">{address}</p><a href={`https://solscan.io/account/${address}`} target="_blank" rel="noreferrer">View on Solscan <span aria-hidden="true">↗</span></a></div>
      </div>
      {error ? <div className="wallet-notice" role="alert">{error} <Link href="/">Try another address ↗</Link></div>
        : !data ? <GekkoLoading className="wallet-notice" detail="Reading Solana balances and requesting CoinGecko prices." />
        : <>
          <section className="wallet-card">
            <div className="wallet-card-top"><span>01 / NATIVE BALANCE</span><span>FINALIZED RPC</span></div>
            <div className="wallet-value">{formatDisplayAmount(data.lamports,9)} <span>SOL</span></div>
            <small>Balance as of {new Date(data.asOf).toUTCString()} · Solana RPC</small>
          </section>
          <section className="activity holdings">
            <h2>Top token holdings (over $1)</h2>
            <div className="wallet-section-context">CURRENT / SOLANA RPC + COINGECKO</div>
            {data.tokenIssue && <p className="wallet-notice" role="status">{data.tokenIssue}</p>}
            {priced.length > 0 ? <ul>{priced.map(token=><li key={token.mint}>
              <span className="holding-identity"><TokenAvatar imageUrl={token.imageUrl} label={token.symbol || token.name || '?'} /><span>{token.coinId
                ? <a href={`https://www.coingecko.com/en/coins/${token.coinId}`} target="_blank" rel="noreferrer" className="holding-mint">{token.name || 'Unknown token'} ↗</a>
                : <span>{token.name || 'Unknown token'} <small>CoinGecko listing not verified</small></span>}</span></span>
              <span>{formatDisplayAmount(token.amountRaw,token.decimals)} {token.symbol || '(ticker unavailable)'}</span>
              <strong>{formatUsdEstimate(token.amountRaw,token.decimals,token.priceUsd)}</strong>
            </li>)}</ul> : <p>No priced token holdings above $1 were found among checked mints. Unpriced holdings are not treated as zero.</p>}
            <p className="wallet-meta">Top 5 priced holdings strictly above $1 among {data.tokens.length} checked mints. {data.tokenCount > data.tokenLimit ? `Only ${data.tokenLimit} of ${data.tokenCount} nonzero mints were checked. ` : ''}Current USD estimates, not purchase values or a complete portfolio total. CoinGecko links appear only for exact-mint verified listings.</p>
          </section>
          <TradeHistoryView address={address} />
          <EvidenceView address={address} />
        </>}
      <div className="wallet-footer"><span>PUBLIC RECORDS, CLEAR LIMITS.</span><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Market data by CoinGecko ↗</a></div>
    </main>
  </div>;
}
