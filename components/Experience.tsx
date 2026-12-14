'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { isSolanaAddress } from '../lib/address.mjs';
import HeroImprint from './HeroImprint';
import LastRecap from './LastRecap';
import './Landing.css';

export default function Experience() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [address, setAddress] = useState('');
  const [error, setError] = useState('');
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({defaults: {ease: 'power4.out'}});
      intro.from('.cover-word', {yPercent: 110, rotation: 3, duration: 1.1, stagger: .11})
        .from('.cover-description, .lookup-dock, .last-recap, .cover-trust', {y: 18, opacity: 0, duration: .8, stagger: .08}, .5)
        .from('.print-art', {scale: .84, rotation: -12, opacity: 0, duration: 1.7}, .1);
      const onVisibility = () => {intro.paused(document.hidden);};
      document.addEventListener('visibilitychange', onVisibility);
      return () => document.removeEventListener('visibilitychange', onVisibility);
    }, root);
    return () => media.revert();
  }, []);

  function focusInput() {
    inputRef.current?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
    inputRef.current?.focus({preventScroll: true});
  }
  function getRecap(event: React.FormEvent) {
    event.preventDefault();
    const publicAddress = address.trim();
    if (!isSolanaAddress(publicAddress)) {
      setError(publicAddress ? 'That address doesn’t look right. Check your Solana address and try again.' : 'Paste a public Solana address to begin.');
      inputRef.current?.focus();
      return;
    }
    setError(''); setOpening(true);
    router.push(`/wrapped/${encodeURIComponent(publicAddress)}?period=oneyear`);
  }

  return <div className="solprint-cover" ref={pageRef}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="cover-header" id="top">
      <a className="cover-logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110} priority /></a>
      <span className="cover-edition">A YEAR ON SOLANA</span>
      <button className="cover-nav-action" onClick={focusInput}>Find your story <span aria-hidden="true">↗</span></button>
    </header>
    <main id="main-content" tabIndex={-1}>
      <section className="cover-hero" aria-labelledby="hero-title" data-enter>
        <div className="cover-copy">
          <h1 id="hero-title"><span className="cover-mask"><span className="cover-word">Your wallet.</span></span><span className="cover-mask"><span className="cover-word">In full</span></span><span className="cover-mask"><span className="cover-word cover-colour">colour.</span></span></h1>
          <p className="cover-description">The tokens. The obsessions. The days you showed up.<br className="cover-desktop-break"/> Turn a year of Solana trades into your own story.</p>
          <form className="lookup-dock" id="start" onSubmit={getRecap} noValidate aria-busy={opening}>
            <label htmlFor="wallet">Start with a public Solana address</label>
            <div className="lookup-field"><input ref={inputRef} id="wallet" name="walletAddress" value={address} onChange={event => {setAddress(event.target.value); setError(''); setOpening(false);}} placeholder="Paste your address" autoComplete="off" spellCheck={false} aria-invalid={!!error} aria-describedby={error ? 'wallet-error' : 'lookup-note'} /><button type="submit" disabled={opening}>{opening ? 'Opening…' : 'Make my recap'} <span aria-hidden="true">↗</span></button></div>
            {error && <p className="form-error" id="wallet-error" role="alert">{error}</p>}
          </form>
          <p className="cover-trust" id="lookup-note">No connection. No signature. Just your story.</p>
          <LastRecap />
        </div>
        <HeroImprint />
        <div className="cover-bottom-line"><span>EVERY WALLET HAS A STORY.</span><a href="#inside">See what’s inside <span aria-hidden="true">↓</span></a></div>
      </section>
      <section className="cover-inside" id="inside" aria-labelledby="inside-title">
        <div className="inside-intro"><span className="inside-index">THE RECAP</span><h2 id="inside-title">A year of trades.<br/>A story only<br/><em>you could make.</em></h2><p>Follow your familiar tokens, your busiest days and the collection you built along the way.</p></div>
        <div className="inside-sequence">
          <article className="inside-chapter inside-token"><div className="inside-token-art" aria-hidden="true"><span>SOL</span><span>✳</span><span>↗</span></div><div><span className="inside-chapter-number">01</span><h3>Your regulars.</h3><p>The tokens that kept you coming back.</p></div></article>
          <article className="inside-chapter inside-days"><div className="inside-days-art" aria-hidden="true">{Array.from({length: 35}, (_, i) => <i key={i} className={(i * 7 + i * i) % 5 < 2 ? 'lit' : ''}/>)}</div><div><span className="inside-chapter-number">02</span><h3>Your rhythm.</h3><p>See the days your trades left a mark.</p></div></article>
          <article className="inside-chapter inside-print"><div className="inside-print-art" aria-hidden="true"><span>SOL<br/>PRINT</span><b>↗</b></div><div><span className="inside-chapter-number">03</span><h3>Your keepsake.</h3><p>Make a recap worth keeping. And sharing.</p></div></article>
        </div>
      </section>
    </main>
    <footer className="cover-footer"><a className="cover-logo" href="#top" aria-label="SOLPRINT home"><Image src="/brand/lockup-reverse.svg" alt="SOLPRINT" width={550} height={110}/></a><span>Made from observed pool trades.</span><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">On-chain data by CoinGecko ↗</a></footer>
  </div>;
}
