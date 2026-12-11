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
    const rings = element.querySelectorAll('.imprint-ring');
    const sparks = element.querySelectorAll('.imprint-spark');
    if (!scan || !seal) return;

    active.current = createTimeline({ defaults: { ease: 'outExpo' } })
      .add(lines, { strokeDashoffset: [1, 0], opacity: [0.25, 1], duration: 850, delay: stagger(24) }, 0)
      .add(scan, { translateY: ['-135px', '230px'], opacity: [0, 1, 0], duration: 750, ease: 'inOutSine' }, 0)
      .add(rings, { scale: [0.35, 1], opacity: [0, 0.8], rotate: [-35, 0], duration: 1100, delay: stagger(110) }, 100)
      .add(sparks, { scale: [0, 1], opacity: [0, 1], duration: 600, delay: stagger(75, {from:'center'}) }, 350)
      .add(seal, { scale: [0.65, 1.08, 1], rotate: [-25, -6, -9], opacity: [0, 1], duration: 1100, ease:'outExpo' }, 200);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!media.matches) replay();
    const stop = () => {
      active.current?.cancel();
      active.current = null;
      root.current?.querySelectorAll<SVGPathElement | HTMLElement>('.imprint-trace, .imprint-scan, .imprint-seal, .imprint-ring, .imprint-spark')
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

  useEffect(() => {
    const element=root.current;
    if (!element) return;
    let visible=false;
    const update=()=>{element.dataset.ambient=visible && !document.hidden ? 'running' : 'paused';};
    const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? false;update();},{threshold:.1});
    observer.observe(element);
    document.addEventListener('visibilitychange',update);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
  },[]);

  return (
    <div className="hero-art" ref={root} aria-hidden="true" onPointerEnter={event=>{if (event.pointerType === 'mouse' && window.matchMedia('(hover: hover)').matches) replay();}}>
      <div className="imprint-dust">{Array.from({length:12},(_,index)=><i key={index}/>)}</div>
      <div className="art-mark">
        <span className="imprint-ring imprint-ring-one" /><span className="imprint-ring imprint-ring-two" />
        <span className="imprint-spark spark-one" /><span className="imprint-spark spark-two" /><span className="imprint-spark spark-three" /><span className="imprint-spark spark-four" />
        <svg className="imprint-lines" viewBox="0 0 600 390" preserveAspectRatio="xMidYMid meet">
          <path className="imprint-guide" d="M38 92 H562 M38 296 H562" />
          {traces.map((path, index) => <path className="imprint-trace" d={path} pathLength="1" key={index} />)}
          <path className="imprint-center" d="M300 66 V92 M300 296 V322 M18 195 H38 M562 195 H582" />
        </svg>
        <span className="imprint-scan" />
        <span className="imprint-seal"><Image src="/brand/approved-square.svg" alt="" width={420} height={420} /></span>
      </div>
    </div>
  );
}
