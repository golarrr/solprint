'use client';

import { useEffect, useId, useRef } from 'react';
import { gsap } from 'gsap';
import './HeroImprint.css';

/** A folded print: the same contour travels through light, shadow and colour. */
export default function HeroImprint() {
  const root = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, '');
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const breathe = gsap.timeline({repeat: -1, yoyo: true});
      breathe.to('.print-sculpture', {y: -14, rotation: 5, duration: 7, ease: 'sine.inOut'}, 0)
        .to('.print-fold-front', {x: -9, y: 7, rotation: -3, svgOrigin: '300 300', duration: 7, ease: 'sine.inOut'}, 0)
        .to('.print-fold-back', {x: 9, y: -5, rotation: 3, svgOrigin: '300 300', duration: 7, ease: 'sine.inOut'}, 0);
      const reveal = gsap.from('.print-rib', {opacity: 0, duration: 1.1, stagger: .018, ease: 'power2.out'});
      let visible = true;
      const update = () => { const paused = document.hidden || !visible; breathe.paused(paused); reveal.paused(paused); };
      const observer = new IntersectionObserver(entries => {visible = entries[0]?.isIntersecting ?? false; update();});
      observer.observe(element);
      document.addEventListener('visibilitychange', update);
      return () => {observer.disconnect(); document.removeEventListener('visibilitychange', update);};
    }, element);
    return () => media.revert();
  }, []);
  return <div className="print-art" ref={root} aria-hidden="true">
    <span className="print-cross print-cross-a">+</span><span className="print-cross print-cross-b">+</span>
    <svg className="print-sculpture" viewBox="0 0 600 600" fill="none">
      <defs>
        <linearGradient id={`${id}-metal`} x1="100" y1="100" x2="480" y2="460" gradientUnits="userSpaceOnUse">
          <stop stopColor="#14F195"/><stop offset=".19" stopColor="#e2ffd6"/><stop offset=".32" stopColor="#2398a8"/><stop offset=".43" stopColor="#10182d"/><stop offset=".55" stopColor="#b19bff"/><stop offset=".66" stopColor="#9945ff"/><stop offset=".8" stopColor="#ff4d6d"/><stop offset=".91" stopColor="#ffd9a4"/><stop offset="1" stopColor="#dcff65"/>
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1="170" y1="490" x2="480" y2="110" gradientUnits="userSpaceOnUse"><stop stopColor="#14f195"/><stop offset=".45" stopColor="#f5ffc5"/><stop offset=".65" stopColor="#5e51ee"/><stop offset="1" stopColor="#a5ffe0"/></linearGradient>
      </defs>
      <g className="print-fold-back">
        {Array.from({length: 28}, (_, i) => {const n = i * 3.1; return <path className="print-rib" key={i} d={`M ${139+n*.45} ${409-n*.55} C ${38+n} ${220-n*.7}, ${191+n*.9} ${24+n*.6}, ${361+n*.4} ${94+n*.4} C ${561-n*.45} ${175+n*.6}, ${543-n*.7} ${432-n*.3}, ${396-n*.25} ${489-n*.35}`} stroke={`url(#${id}-metal)`} strokeWidth="3.4"/>;})}
      </g>
      <g className="print-fold-front">
        {Array.from({length: 30}, (_, i) => {const n = i * 3; return <path className="print-rib" key={i} d={`M ${144+n*.42} ${404-n*.48} C ${219+n*.8} ${540-n*.7}, ${437-n*.3} ${563-n*.75}, ${479-n*.45} ${387-n*.8} C ${513-n*.6} ${258-n*.5}, ${268+n*.15} ${312-n*.9}, ${277+n*.2} ${130+n*.38}`} stroke={`url(#${id}-edge)`} strokeWidth="3.2"/>;})}
      </g>
    </svg>
    <div className="print-specimen"><span>A print as individual as your trades.</span><span>01 — SOLPRINT</span></div>
  </div>;
}
