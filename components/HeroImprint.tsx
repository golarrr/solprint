'use client';

import { useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { createTimeline, stagger } from 'animejs';
import type { Timeline } from 'animejs';
import './HeroImprint.css';

const traces = [
  'M38 141 H115 L145 114 H249',
  'M38 160 H135 L164 133 H267',
  'M38 179 H101 L130 152 H251',
  'M38 198 H119 L148 171 H235',
  'M38 217 H92 L121 190 H241',
  'M38 236 H108 L137 209 H226',
  'M38 255 H81 L110 228 H220',
  'M38 274 H97 L126 247 H211',
  'M562 141 H485 L455 114 H351',
  'M562 160 H465 L436 133 H333',
  'M562 179 H499 L470 152 H349',
  'M562 198 H481 L452 171 H365',
  'M562 217 H508 L479 190 H359',
  'M562 236 H492 L463 209 H374',
  'M562 255 H519 L490 228 H380',
  'M562 274 H503 L474 247 H389',
];

export default function HeroImprint() {
  const root = useRef<HTMLDivElement>(null);
  const active = useRef<Timeline | null>(null);

  const replay = useCallback(() => {
    const element = root.current;
    if (!element || document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    active.current?.cancel();
    const lines = element.querySelectorAll('.imprint-trace');
    const scan = element.querySelector('.imprint-scan');
    const seal = element.querySelector('.imprint-seal');
    if (!scan || !seal) return;

    active.current = createTimeline({ defaults: { ease: 'outExpo' } })
      .add(lines, { strokeDashoffset: [1, 0], opacity: [0.25, 1], duration: 850, delay: stagger(24) }, 0)
      .add(scan, { translateY: ['-135px', '230px'], opacity: [0, 1, 0], duration: 750, ease: 'inOutSine' }, 0)
      .add(seal, { scale: [1.16, 1], rotate: [-15, -9], opacity: [0.5, 1], duration: 650 }, 270);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!media.matches) replay();
    const stop = () => {
      active.current?.cancel();
      active.current = null;
      root.current?.querySelectorAll<SVGPathElement | HTMLElement>('.imprint-trace, .imprint-scan, .imprint-seal')
        .forEach(node => node.removeAttribute('style'));
    };
    const onVisibility = () => {
      if (document.hidden) stop();
    };
    media.addEventListener('change', stop);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      media.removeEventListener('change', stop);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [replay]);

  return (
    <div className="hero-art" ref={root}>
      <div className="art-head"><span>THE PUBLIC RECORD</span><span>SOL / 001</span></div>
      <div className="art-mark" aria-hidden="true">
        <svg className="imprint-lines" viewBox="0 0 600 390" preserveAspectRatio="xMidYMid meet">
          <path className="imprint-guide" d="M38 92 H562 M38 296 H562" />
          {traces.map((path, index) => <path className="imprint-trace" d={path} pathLength="1" key={index} />)}
          <path className="imprint-center" d="M300 66 V92 M300 296 V322 M18 195 H38 M562 195 H582" />
        </svg>
        <span className="imprint-scan" />
        <span className="imprint-seal"><Image src="/brand/approved-square.svg" alt="" width={420} height={420} /></span>
        <span className="imprint-coordinate imprint-coordinate-left">READ / 00:00</span>
        <span className="imprint-coordinate imprint-coordinate-right">NO SIGNATURE</span>
      </div>
      <div className="art-foot">
        <span>NOT A WALLET CONNECTION</span>
        <button type="button" className="imprint-replay" onClick={replay} aria-label="Replay imprint animation">REPRINT <span aria-hidden="true">↗</span></button>
      </div>
    </div>
  );
}
