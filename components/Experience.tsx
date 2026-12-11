'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { animate, createTimeline, stagger } from 'animejs';
import { isSolanaAddress } from '../lib/address.mjs';
import HeroImprint from './HeroImprint';
import {startRecapAudio} from '../lib/recap-audio';

export default function Experience() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const root = pageRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || motion.matches) return;
    const timeline = createTimeline({defaults:{ease:'outExpo'}})
      .add(root.querySelectorAll('.hero-title-line'),{translateY:['110%','0%'],duration:1050,delay:stagger(110)},0)
      .add(root.querySelectorAll('.hero-description, #start, .under-form'),{translateY:[18,0],opacity:[0,1],duration:800,delay:stagger(90)},300)
      .add(root.querySelector('.hero-art')!,{translateY:[28,0],opacity:[0,1],duration:1000},250);
    const animations:ReturnType<typeof animate>[] = [];
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animations.push(animate(entry.target,{translateY:[32,0],opacity:[0,1],duration:850,ease:'outExpo'}));
        observer.unobserve(entry.target);
      }
    },{threshold:.15});
    root.querySelectorAll('.coverage-card, .section-head, .method > div').forEach(element=>observer.observe(element));
    const stop = () => {timeline.cancel(); animations.forEach(animation=>animation.cancel()); observer.disconnect();};
    motion.addEventListener('change',stop);
    return () => {stop(); motion.removeEventListener('change',stop);};
  },[]);

  function getRecap(event: React.FormEvent) {
    event.preventDefault();
    const publicAddress = address.trim();
    if (!isSolanaAddress(publicAddress)) {
      setError(publicAddress ? 'That address is not a valid 32-byte Solana public address. Check it and try again.' : 'Paste a public Solana address to get its recap.');
      inputRef.current?.focus();
      return;
    }
    setError('');
    setOpening(true);
    void startRecapAudio();
    router.push(`/wrapped/${encodeURIComponent(publicAddress)}?period=oneyear`);
  }

  return <div ref={pageRef}>
    <header className="header" id="top">
      <a className="logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110} priority /></a>
      <a className="header-link" href="#wallet" onClick={event=>{event.preventDefault();inputRef.current?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});inputRef.current?.focus({preventScroll:true});}}>Start a lookup <span aria-hidden="true">↗</span></a>
    </header>
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title"><span className="hero-title-mask"><span className="hero-title-line">Every</span></span><span className="hero-title-mask"><span className="hero-title-line">wallet has</span></span><span className="hero-title-mask"><span className="hero-title-line hero-title-accent">a story.</span></span></h1>
          <p className="hero-description">Start with an address. Explore current balances, tokens and observed trades, with the limits of each source in plain sight. No connection or signature required.</p>
          <form id="start" onSubmit={getRecap} noValidate aria-busy={opening}>
            <label htmlFor="wallet">Public Solana address</label>
            <div className="input-wrap"><input ref={inputRef} id="wallet" value={address} onChange={event => { setAddress(event.target.value); setError(''); setOpening(false); }} placeholder="Paste a public Solana address" autoComplete="off" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? 'wallet-error' : undefined} /><button type="submit" disabled={opening}>{opening ? 'Opening recap…' : 'Get recap'} <span aria-hidden="true">↗</span></button></div>
            {error && <p className="form-error" id="wallet-error" role="alert">{error}</p>}
          </form>
          <p className="under-form">SOLANA MAINNET <span aria-hidden="true">/</span> PUBLIC RECORDS ONLY <span aria-hidden="true">/</span> READ-ONLY</p>
        </div>
        <HeroImprint />
      </section>
      <section className="coverage" id="coverage">
        <div className="section-head"><h2>What&apos;s in<br /><em>the record.</em></h2><p>Current holdings and prices, recent address activity, and on-demand CoinGecko trade records with explicit coverage.</p></div>
        <div className="coverage-grid">
          <article className="coverage-card"><span className="coverage-number">BALANCE / LIVE</span><h3>Native SOL balance.</h3><p>The address&apos;s current finalized native SOL balance, with the RPC slot shown alongside it.</p><span className="coverage-source">SOLANA RPC</span></article>
          <article className="coverage-card"><span className="coverage-number">TOKENS / CURRENT</span><h3>Token holdings.</h3><p>Nonzero SPL token balances by mint from Solana RPC, with CoinGecko on-chain USD prices where available. Unpriced tokens stay visible.</p><span className="coverage-source">SOLANA RPC + COINGECKO</span></article>
          <article className="coverage-card"><span className="coverage-number">TRADES / OBSERVED</span><h3>Observed trades.</h3><p>Explore the last year of observed activity. See observed trades with pagination limits stated — not an invented lifetime total.</p><span className="coverage-source">COINGECKO PRO</span></article>
        </div>
      </section>
      <section className="method" id="method"><div><h2>The unknowns<br /><em>stay visible.</em></h2></div><div><p>CoinGecko indexed trade records are not a complete Solana transaction ledger or necessarily one record per economic swap. Window and page caps are shown. CoinGecko provides all-time token PnL estimates where available; period PnL is unavailable. Fee-payer totals are bounded RPC observations. A public lookup does not establish wallet ownership. A transaction referencing an address does not prove that address signed it.</p><p>Prices are current estimates, not historical valuations. RPC and price services can be unavailable or rate-limited; the site shows unavailable data rather than substituting sample figures. This is not investment advice.</p><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Market data by CoinGecko ↗</a></div></section>
    </main>
    <footer><a className="logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110} /></a><span>PUBLIC RECORDS, CLEAR LIMITS.</span><span>INDEPENDENT PROJECT · NOT AFFILIATED WITH SOLANA OR COINGECKO.</span></footer>
  </div>;
}
