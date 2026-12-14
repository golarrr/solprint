'use client';
import {useEffect,useRef} from 'react';
import {gsap} from 'gsap';
import type {TradeHistory} from '../lib/wallet-history';
import TokenAvatar from './TokenAvatar';
import {tokenLabel} from '../lib/token-label';
import {venueLogo} from '../lib/venue-logo';



/** Chapter-specific artwork. All loops share GSAP's ticker and sleep with the tab. */
export default function RecapAtmosphere({chapter,data,animate=true}:{chapter:number;data:TradeHistory;animate?:boolean}) {
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!root.current || !animate)return;
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const ctx=gsap.context(()=>{
    const loops=gsap.timeline({repeat:-1,yoyo:true,paused:true});
    if(chapter===0)loops.to('.year-art-lines i',{opacity:.35,stagger:.08,duration:1.6,ease:'sine.inOut'},0);
    if(chapter===1){
     gsap.utils.toArray<HTMLElement>('.token-art-float').forEach((item,index)=>{
      loops.add(gsap.fromTo(item,{y:0,rotation:index===1?1:-1},{y:index===1?-7:-10,rotation:index===1?-1:1,duration:3.2+index*.45,ease:'sine.inOut',repeat:-1,yoyo:true}),0);
     });
    }
    if(chapter===4)loops.to('.calendar-watermark',{rotation:4,y:12,duration:9,ease:'sine.inOut'},0);
    if(chapter===2)loops.to('.museum-object',{y:-12,rotation:5,stagger:.3,duration:3.5,ease:'sine.inOut'},0);

    if(chapter===5)loops.to('.receipt-type',{x:-25,duration:6,ease:'sine.inOut'},0);
    let visible=false;
    const update=()=>{if(document.hidden || !visible)loops.pause();else loops.resume();};
    const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? false;update();},{threshold:0});
    observer.observe(root.current!);
    document.addEventListener('visibilitychange',update);
    return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
   },root);
   return()=>ctx.revert();
  });
  return()=>media.revert();
 },[chapter,animate]);
 const museum=data.insights.memeMints.slice(0,3);
 return <div ref={root} className={`chapter-art chapter-art-${chapter}`} aria-hidden="true">
  {chapter===0 && <div className="year-art"><span>ONE WALLET</span><strong>A YEAR<br/>IN MOTION<span>.</span></strong><div className="year-art-lines">{Array.from({length:12},(_,i)=><i key={i}/>)}</div><small>EVERY WALLET HAS A STORY</small></div>}
  {chapter===1 && <div className="token-art">{data.topTraded.slice(0,3).map((token,i)=><div className="token-art-item" key={token.mint}><div className="token-art-float"><span>0{i+1}</span><TokenAvatar imageUrl={data.tokenMetadata[token.mint]?.imageUrl} label={data.tokenMetadata[token.mint]?.symbol||'?'} size={96}/><b>{data.tokenMetadata[token.mint]?.symbol || token.mint.slice(0,6)}</b></div></div>)}</div>}
  {chapter===2 && <div className="museum-gallery">{(museum.length?museum:[null]).map(token=><div className="museum-exhibit" key={token?.mint || 'empty'}><div className="museum-object">{token?<TokenAvatar imageUrl={data.tokenMetadata[token.mint]?.imageUrl} label={data.tokenMetadata[token.mint]?.symbol||'?'} size={110}/>:<span>?</span>}</div><div className="museum-plinth"/><span className="museum-caption">{token?tokenLabel(data.tokenMetadata[token.mint]?.name,data.tokenMetadata[token.mint]?.symbol,token.mint):'No classified meme tokens found'}<small>{token?`${token.transactions} observed trades`:'Some tokens could not be classified'}</small></span></div>)}</div>}
  {chapter===3 && data.topVenues[0] && <div className="venue-feature"><span>YOUR MOST VISITED POOL VENUE</span><TokenAvatar imageUrl={venueLogo(data.topVenues[0].dex)} label={data.topVenues[0].dex} size={180}/><strong>{data.topVenues[0].dex.replaceAll('_',' ').replaceAll('-',' ')}</strong></div>}
  {chapter===4 && <div className="calendar-watermark">SHOWED<br/>UP.</div>}
  {chapter===5 && <div className="receipt-type">YOUR<br/>RECEIPT<span>↙</span></div>}
 </div>;
}
