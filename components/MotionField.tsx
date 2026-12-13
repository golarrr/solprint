'use client';

import {useEffect, useRef} from 'react';
import {gsap} from 'gsap';

// Fixed coordinates make the decoration stable across renders and never represent wallet data.
const particles = Array.from({length: 28}, (_, i) => ({
  x: 4 + (i * 73 + i * i * 13) % 92,
  y: 5 + (i * 47 + i * i * 7) % 88,
  size: i % 7 === 0 ? 6 : i % 3 === 0 ? 4 : 2,
}));

export default function MotionField({scene}:{scene:number}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const dots = element.querySelectorAll('.motion-field-dot');
      const contours = element.querySelectorAll('.motion-field-contour');
      const glints = element.querySelectorAll('.motion-field-glint');
      const timeline = gsap.timeline({paused:true});
      timeline.to(dots, {
        y: i => (i % 2 ? -15 : 18), x: i => (i % 3 - 1) * 12,
        opacity: i => i % 3 === 0 ? .75 : .38,
        duration: 3.8, ease: 'sine.inOut', stagger: {each:.13, from:'center'}, repeat:-1, yoyo:true,
      }, 0);
      timeline.to(contours, {rotation: scene % 2 ? -16 : 16, scale:1.07, transformOrigin:'50% 50%', duration:9, ease:'sine.inOut', stagger:.55, repeat:-1, yoyo:true}, 0);
      timeline.to(glints, {rotation:90, scale:1.28, transformOrigin:'50% 50%', duration:4.5, ease:'sine.inOut', stagger:.8, repeat:-1, yoyo:true}, 0);
      let visible = false;
      const update = () => visible && !document.hidden ? timeline.play() : timeline.pause();
      const observer = new IntersectionObserver(entries => {visible = entries[0]?.isIntersecting ?? false; update();}, {threshold:.05});
      observer.observe(element);
      document.addEventListener('visibilitychange', update);
      return () => {observer.disconnect(); document.removeEventListener('visibilitychange', update);};
    }, element);
    return () => media.revert();
  }, [scene]);

  return <div className={`motion-field motion-field-${scene}`} ref={root} aria-hidden="true">
    <div className="motion-field-halo" />
    <svg className="motion-field-geometry" viewBox="0 0 500 500" fill="none">
      {scene % 3 === 0 ? <><ellipse className="motion-field-contour" cx="250" cy="250" rx="215" ry="145" transform="rotate(-32 250 250)"/><ellipse className="motion-field-contour" cx="250" cy="250" rx="190" ry="120" transform="rotate(35 250 250)"/></> : scene % 3 === 1 ? <><rect className="motion-field-contour" x="65" y="65" width="370" height="370" rx="75" transform="rotate(18 250 250)"/><rect className="motion-field-contour" x="105" y="105" width="290" height="290" rx="45" transform="rotate(-12 250 250)"/></> : <><path className="motion-field-contour" d="M250 32 460 155 460 345 250 468 40 345 40 155Z"/><path className="motion-field-contour" d="M250 78 420 177 420 323 250 422 80 323 80 177Z"/></>}
      <path className="motion-field-glint" d="M80 80v32m-16-16h32"/><path className="motion-field-glint" d="M415 368v42m-21-21h42"/>
    </svg>
    {particles.map((dot, i) => <i className="motion-field-dot" key={i} style={{left:`${dot.x}%`,top:`${dot.y}%`,width:dot.size,height:dot.size}} />)}
  </div>;
}
