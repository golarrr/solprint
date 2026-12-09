'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type {WalletOverview} from '../lib/live-wallet';
import {compareHoldingValue,formatDisplayAmount,formatUsdEstimate,holdingValueOverOneDollar} from '../lib/amount.mjs';
import TradeHistoryView from './TradeHistoryView';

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

  return <>
    <header className="header"><Link className="logo" href="/" aria-label="SOLPRINT home"><Image src="/brand/lockup-ink.svg" alt="SOLPRINT" width={550} height={110} priority /></Link><Link className="header-link" href="/">Another lookup ↗</Link></header>
    <main className="wallet-page">
      <div className="eyebrow">SOLPRINT / SOLANA MAINNET</div>
      <h1>Address</h1>
      <p className="wallet-address">{address}</p>
      {error ? <div className="wallet-notice" role="alert">{error} <Link href="/">Try another address ↗</Link></div>
        : !data ? <div className="wallet-notice" role="status">Reading Solana balances and requesting CoinGecko prices…</div>
        : <>
          <section className="wallet-card">
            <div className="eyebrow">NATIVE SOL BALANCE</div>
            <div className="wallet-value">{formatDisplayAmount(data.lamports,9)} <span>SOL</span></div>
            <small>Finalized Solana RPC balance · {new Date(data.asOf).toUTCString()}</small>
          </section>
          <section className="activity holdings">
            <div className="eyebrow">SOLANA RPC + COINGECKO</div>
            <h2>Top token holdings (over $1)</h2>
            {data.tokenIssue && <p className="wallet-notice" role="status">{data.tokenIssue}</p>}
            {priced.length > 0 ? <ul>{priced.map(token=><li key={token.mint}>
              <span className="holding-identity">{token.coinId
                ? <a href={`https://www.coingecko.com/en/coins/${token.coinId}`} target="_blank" rel="noreferrer" className="holding-mint">{token.name || 'Unknown token'} ↗</a>
                : <span>{token.name || 'Unknown token'} <small>CoinGecko listing not verified</small></span>}</span>
              <span>{formatDisplayAmount(token.amountRaw,token.decimals)} {token.symbol || '(ticker unavailable)'}</span>
              <strong>{formatUsdEstimate(token.amountRaw,token.decimals,token.priceUsd)}</strong>
            </li>)}</ul> : <p>No priced token holdings above $1 were found among checked mints. Unpriced holdings are not treated as zero.</p>}
            <p className="wallet-meta">Top 5 priced holdings strictly above $1 among {data.tokens.length} checked mints. {data.tokenCount > data.tokenLimit ? `Only ${data.tokenLimit} of ${data.tokenCount} nonzero mints were checked. ` : ''}Current USD estimates, not purchase values or a complete portfolio total. CoinGecko links appear only for exact-mint verified listings.</p>
          </section>
          <TradeHistoryView address={address} />
        </>}
      <p className="wallet-notice"><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Market data by CoinGecko ↗</a></p>
    </main>
  </>;
}
