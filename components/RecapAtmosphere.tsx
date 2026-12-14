'use client';
import {useEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {MorphSVGPlugin} from 'gsap/MorphSVGPlugin';
import {MotionPathPlugin} from 'gsap/MotionPathPlugin';
import type {TradeHistory} from '../lib/wallet-history';
import TokenAvatar from './TokenAvatar';
import {tokenLabel} from '../lib/token-label';
gsap.registerPlugin(MorphSVGPlugin,MotionPathPlugin);

const ribbon='M95 280C60 80 340 30 420 170C500 310 175 500 125 360C75 220 385 100 420 265C455 430 165 490 95 280Z';
const folded='M85 260C150 20 420 100 430 235C440 370 90 440 105 315C120 190 360 30 395 195C430 360 160 490 85 260Z';

/** Chapter-specific artwork. All loops share GSAP's ticker and sleep with the tab. */
export default function RecapAtmosphere({chapter,data,animate=true}:{chapter:number;data:TradeHistory;animate?:boolean}) {
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!root.current || !animate)return;
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const ctx=gsap.context(()=>{
    const loops=gsap.timeline({repeat:-1,yoyo:true});
    if(chapter===0){loops.to('.sculpture-fold',{morphSVG:folded,duration:8,ease:'sine.inOut',stagger:.06},0);loops.to('.sculpture',{rotation:8,y:-12,duration:8,ease:'sine.inOut'},0);}
    if(chapter===1)loops.to('.ranking-watermark',{y:16,duration:6,ease:'sine.inOut'},0);
    if(chapter===4)loops.to('.calendar-watermark',{rotation:4,y:12,duration:9,ease:'sine.inOut'},0);
    if(chapter===2)loops.to('.museum-object',{y:-12,rotation:5,stagger:.3,duration:3.5,ease:'sine.inOut'},0);
    if(chapter===3){root.current?.querySelectorAll('.route-traveler').forEach((node,i)=>{gsap.to(node,{motionPath:{path:`#venue-route-${i%3}`,align:`#venue-route-${i%3}`,alignOrigin:[.5,.5]},duration:5+i,repeat:-1,ease:'none'});});}
    if(chapter===5)loops.to('.receipt-type',{x:-25,duration:6,ease:'sine.inOut'},0);
   },root);
   const visibility=()=>ctx.getTweens().forEach((t:gsap.core.Tween)=>document.hidden?t.pause():t.resume());
   document.addEventListener('visibilitychange',visibility);visibility();
   return()=>{document.removeEventListener('visibilitychange',visibility);ctx.revert();};
  });
  return()=>media.revert();
 },[chapter,animate]);
 const museum=data.topTraded.filter(t=>data.tokenMetadata[t.mint]?.category==='meme').slice(0,3);
 return <div ref={root} className={`chapter-art chapter-art-${chapter}`} aria-hidden="true">
  {chapter===0 && <svg className="sculpture" viewBox="0 0 540 540" fill="none"><defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2=".7"><stop stopColor="#020915"/><stop offset=".18" stopColor="#658cff"/><stop offset=".3" stopColor="#f5d6ff"/><stop offset=".39" stopColor="#4117a4"/><stop offset=".52" stopColor="#070b19"/><stop offset=".66" stopColor="#ff7148"/><stop offset=".73" stopColor="#fff1ae"/><stop offset=".8" stopColor="#9e4eff"/><stop offset="1" stopColor="#071018"/></linearGradient></defs>{Array.from({length:12},(_,i)=><path key={i} className="sculpture-rib" d={ribbon} stroke="url(#metal)" strokeWidth={2.5} transform={`translate(${i*1.5} ${i*1.1}) rotate(${i*2.5} 270 270)`}/>)}<path className="sculpture-fold" d={ribbon} stroke="#e3d7ff" strokeWidth=".6"/></svg>}
  {chapter===1 && <div className="ranking-watermark">ON<br/>REPEAT<span>↗</span></div>}
  {chapter===2 && <div className="museum-gallery">{(museum.length?museum:[null]).map(token=><div className="museum-exhibit" key={token?.mint || 'empty'}><div className="museum-object">{token?<TokenAvatar imageUrl={data.tokenMetadata[token.mint]?.imageUrl} label={data.tokenMetadata[token.mint]?.symbol||'?'} size={110}/>:<span>?</span>}</div><div className="museum-plinth"/><span className="museum-caption">{token?tokenLabel(data.tokenMetadata[token.mint]?.name,data.tokenMetadata[token.mint]?.symbol,token.mint):'No classified meme tokens'}<small>{token?`${token.transactions} observed trades`:'An empty exhibition'}</small></span></div>)}</div>}
  {chapter===3 && <svg className="venue-map" viewBox="0 0 600 500" fill="none"><defs><pattern id="route-grid" width="35" height="35" patternUnits="userSpaceOnUse"><path d="M35 0H0V35" stroke="currentColor" opacity=".12"/></pattern></defs><rect width="600" height="500" fill="url(#route-grid)"/>{['M30 400C140 400 140 100 300 100S450 350 570 350','M30 100C180 100 200 400 360 400S460 170 570 170','M80 480C80 280 510 250 510 20'].map((d,i)=><g key={d}><path id={`venue-route-${i}`} d={d} stroke={['#e6ff00','#14f195','#a78bfa'][i]} strokeWidth="2"/><circle className="route-traveler" r="7" fill={['#e6ff00','#14f195','#a78bfa'][i]}/></g>)}{[[300,100],[360,400],[510,170]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="19" fill="#0d211c" stroke="#e6ff00"/><text x={x} y={y+4} textAnchor="middle" fill="#e6ff00" fontSize="11">0{i+1}</text></g>)}</svg>}
  {chapter===4 && <div className="calendar-watermark">SHOWED<br/>UP.</div>}
  {chapter===5 && <div className="receipt-type">KEEP<br/>THE<br/>RECEIPT<span>↙</span></div>}
 </div>;
}
