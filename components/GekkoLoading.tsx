'use client';

import {useEffect, useRef} from 'react';
import {gsap} from 'gsap';
import './StoryLoading.css';

export default function GekkoLoading({detail,className = ''}:{detail:string;className?:string}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const loop = gsap.timeline({repeat: -1});
      loop.to('.story-loading-line', {scaleY: .22, duration: .7, stagger: {each: .07, from: 'center'}, ease: 'sine.inOut'})
        .to('.story-loading-line', {scaleY: 1, duration: .9, stagger: {each: .06, from: 'edges'}, ease: 'sine.inOut'}, '-=.4');
      const visibility = () => {loop.paused(document.hidden);};
      document.addEventListener('visibilitychange', visibility);
      return () => document.removeEventListener('visibilitychange', visibility);
    }, root);
    return () => media.revert();
  }, []);
  return <div ref={root} className={`story-loading ${className}`} role="status">
    <div className="story-loading-print" aria-hidden="true">{Array.from({length: 15}, (_, i) => <span className="story-loading-line" key={i} style={{height: `${28 + Math.sin(i / 14 * Math.PI) * 68}%`}}/>)}</div>
    <div><strong>Your story is taking shape.</strong><p>{detail}</p><span className="story-loading-note">Reading the on-chain record</span></div>
  </div>;
}
