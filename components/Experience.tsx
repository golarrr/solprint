'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { isSolanaAddress } from '../lib/address.mjs';

export default function Experience() {
  const router = useRouter();
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');

  function lookup(event: React.FormEvent) {
    event.preventDefault();
    if (!isSolanaAddress(address.trim())) {
      setError('Enter a valid 32-byte Solana public address.');
      return;
    }
    router.push(`/wallet/${encodeURIComponent(address.trim())}`);
  }

  return <>
    <header className="header" id="top">
      <a className="logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-ink.svg" alt="SOLPRINT" width={550} height={110} priority /></a>
      <nav aria-label="Main navigation"><a href="#coverage">What you get</a><a href="#method">Data & limitations</a></nav>
      <a className="header-link" href="#start">Look up a wallet <span aria-hidden="true">↗</span></a>
    </header>
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow"><span className="registration-dot" /> SOLPRINT <span className="slash">/</span> SOLANA MAINNET</div>
          <h1 id="hero-title">See what&apos;s<br /><span>on record.</span></h1>
          <p className="hero-description">Look up a public Solana address. See current balances, available CoinGecko prices, and request observed trade records by week, month or year — without connecting a wallet.</p>
          <form id="start" onSubmit={lookup} noValidate>
            <label htmlFor="wallet">Public Solana address</label>
            <div className="input-wrap"><input id="wallet" value={address} onChange={event => { setAddress(event.target.value); setError(''); }} placeholder="Paste a public address" autoComplete="off" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? 'wallet-error' : undefined} /><button type="submit">Look up <span aria-hidden="true">↗</span></button></div>
            {error && <p className="form-error" id="wallet-error" role="alert">{error}</p>}
          </form>
          <p className="under-form">Read-only lookup · No wallet connection or signature required</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-head"><span>THE WALLET PRESS</span><span>PUBLIC RECORD / SOL</span></div>
          <div className="art-mark"><Image src="/brand/approved-square.svg" alt="" width={420} height={420} /></div>
          <div className="art-foot"><span>AN ADDRESS IS ENOUGH TO START.</span><span>NO SIGN-IN NEEDED ↗</span></div>
        </div>
      </section>
      <div className="ticker" aria-hidden="true"><div>PUBLIC ADDRESS <span>✳</span> TOKEN HOLDINGS <span>✳</span> COINGECKO PRICES <span>✳</span> RECENT SIGNATURES <span>✳</span> PUBLIC ADDRESS <span>✳</span> TOKEN HOLDINGS <span>✳</span></div></div>
      <section className="coverage" id="coverage">
        <div className="section-head"><div><div className="eyebrow">THE LIVE LOOKUP <span className="slash">/</span> WHAT IT RETURNS</div><h2>Only what<br /><em>we can show.</em></h2></div><p>Current holdings and prices, recent address activity, and on-demand CoinGecko trade records with explicit coverage.</p></div>
        <div className="coverage-grid">
          <article className="coverage-card"><span className="coverage-number">01 / ACCOUNT</span><h3>Native SOL balance.</h3><p>The address&apos;s current finalized native SOL balance, with the RPC slot shown alongside it.</p><span className="coverage-source">SOURCE / SOLANA RPC</span></article>
          <article className="coverage-card"><span className="coverage-number">02 / HOLDINGS</span><h3>Token accounts.</h3><p>Nonzero SPL token balances by mint from Solana RPC, with CoinGecko on-chain USD prices where available. Unpriced tokens stay visible.</p><span className="coverage-source">SOURCE / SOLANA RPC + COINGECKO</span></article>
          <article className="coverage-card"><span className="coverage-number">03 / PERIODS</span><h3>Dated trade records.</h3><p>Request the last seven UTC days, month-to-date or year-to-date. See observed activity with pagination limits stated — not an invented lifetime total.</p><span className="coverage-source">SOURCE / COINGECKO PRO · SOLANA RPC FOR RECENT SIGNATURES</span></article>
        </div>
      </section>
      <section className="method" id="method"><div><div className="eyebrow">THE FINE PRINT <span className="slash">/</span> BEFORE YOU LOOK</div><h2>What this<br /><em>isn&apos;t.</em></h2></div><div><p>CoinGecko indexed trade records are not a complete Solana transaction ledger or necessarily one record per economic swap. Window and page caps are shown. We do not calculate PnL, fees or wallet ownership. A transaction referencing an address does not prove that address signed it.</p><p>Prices are current estimates, not historical valuations. RPC and price services can be unavailable or rate-limited; the site shows unavailable data rather than substituting sample figures. This is not investment advice.</p><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Market data by CoinGecko ↗</a></div></section>
    </main>
    <footer><a className="logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110} /></a><span>PUBLIC RECORDS, CLEAR LIMITS.</span><span>INDEPENDENT PROJECT · NOT AFFILIATED WITH SOLANA OR COINGECKO.</span></footer>
  </>;
}
