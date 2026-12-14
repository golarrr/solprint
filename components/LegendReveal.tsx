'use client';
import {useEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import type {TradeHistory} from '../lib/wallet-history';
import type {WalletOverview} from '../lib/live-wallet';
import {withDustLegend} from '../lib/wallet-legends.mjs';
import {legendExportFields} from '../lib/legend-export.mjs';
import './Collectible.css';

function emblemPaths(id:string):string[]{
 const paths:string[]=[];
 if(id==='trencher'){
  paths.push('M30 17 75 62 M23 24 30 17 37 10 M70 55 84 69 82 88 66 96 52 82 58 68Z M16 99H101 M82 23V37 M75 30H89 M93 48V58 M88 53H98 M22 53V63 M17 58H27');
 }else if(id==='active-days'){
  for(let i=0;i<24;i++){const a=i*Math.PI/12;paths.push(`M${60+Math.cos(a)*31} ${60+Math.sin(a)*31}L${60+Math.cos(a)*51} ${60+Math.sin(a)*51}`);}
  paths.push('M60 36A24 24 0 1 1 59.99 36 M60 45V61L73 69');
 }else if(id==='century'){
  for(let i=0;i<4;i++){const r=52-i*7;paths.push(`M60 ${60-r}A${r} ${r} 0 1 1 59.99 ${60-r}`);}
  paths.push('M43 49 48 45V75 M60 46V74H69V46Z M79 46V74H88V46Z');
 }else if(id==='pool-hopper'){
  for(let i=0;i<4;i++){const y=30+i*20;paths.push(`M12 ${y}C35 ${y-34} 85 ${y+34} 108 ${y}`);}
  paths.push('M32 14V106 M60 14V106 M88 14V106');
 }else{paths.push('M27 37H93L87 99H33Z M38 37V27C38 15 82 15 82 27V37 M39 57H81 M42 68H78 M45 79H75 M18 20V32 M12 26H24 M94 55V67 M88 61H100 M91 17V25 M87 21H95');}
 return paths;
}
const stocks=['#c2acff','#ffd476','#dfff00','#9ce7dc','#f6a791'];

export default function LegendReveal({data,wallet,address,animate=true}:{data:TradeHistory;wallet:WalletOverview|null;address:string;animate?:boolean}) {
 const legends=withDustLegend(data.legends,wallet);
 const root=useRef<HTMLElement>(null);
 const [includeAddress,setIncludeAddress]=useState(false);const [error,setError]=useState('');
 const [exporting,setExporting]=useState(false);
 const [selected,setSelected]=useState(legends.primary ?? legends.badges[0]?.id ?? '');
 const active=legends.badges.find(b=>b.id===selected) ?? null;
 const primary=active?.status==='earned' ? active : null;
 const earned=legends.badges.filter(b=>b.status==='earned');
 useEffect(()=>{
  const element=root.current;if(!element)return;
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const ctx=gsap.context(()=>{
    const timeline=gsap.timeline().from('.legend-card-number',{opacity:0,y:8,duration:.45,stagger:.08}).from('.legend-tile-art',{opacity:0,scale:.8,duration:.85,ease:'power3.out',stagger:.07},.12).from('.legend-tile-name',{opacity:0,y:10,duration:.5,stagger:.06},.35);
    const onVisibility=()=>{if(document.hidden)timeline.pause();else timeline.resume();};document.addEventListener('visibilitychange',onVisibility);onVisibility();
    return()=>document.removeEventListener('visibilitychange',onVisibility);
   },element);
   return()=>ctx.revert();
  });return()=>media.revert();
 },[]);
 useEffect(()=>{
  const element=root.current;if(!element||!animate)return;
  const media=gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   const art=element.querySelector('.is-selected .legend-tile-art svg');
   if(!art)return;
   const tween=gsap.to(art,{y:-4,rotation:2,transformOrigin:'50% 50%',duration:3.5,ease:'sine.inOut',repeat:-1,yoyo:true});
   const onVisibility=()=>{if(document.hidden)tween.pause();else tween.resume();};document.addEventListener('visibilitychange',onVisibility);onVisibility();
   return()=>{document.removeEventListener('visibilitychange',onVisibility);tween.revert();};
  });return()=>media.revert();
 },[selected,animate]);
 async function download() {
  if(exporting)return;
  setExporting(true);setError('');try {
   const f=legendExportFields({legend:primary,start:data.requestedStart,end:data.requestedEnd,asOf:data.asOf,partial:legends.partial,address,includeAddress});
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d');if(!c)throw new Error('Canvas unavailable');
   await document.fonts.load('800 94px Syne').catch(()=>[]);
   await document.fonts.ready;
   c.fillStyle='#eeeadd';c.fillRect(0,0,1080,1920);
   c.fillStyle='#171715';c.font='800 36px Syne, sans-serif';c.fillText('SOLPRINT',64,84);c.textAlign='right';c.font='500 20px monospace';c.fillText('THE COLLECTED EDITION',1016,80);c.textAlign='left';c.fillRect(64,115,952,2);
   c.font='800 94px Syne, sans-serif';c.fillText('PROOF OF',60,225);c.fillText('SHOWING UP.',60,320,960);
   c.font='500 23px monospace';c.fillText(`${earned.length} of ${legends.badges.length} legends unlocked`,64,376);
   legends.badges.forEach((badge,index)=>{
     const col=index%2,row=Math.floor(index/2),last=index===legends.badges.length-1&&index%2===0,x=64+col*488,y=430+row*367,w=last?952:464,h=339,unlocked=badge.status==='earned';
     c.fillStyle=unlocked?stocks[index%stocks.length]:'#dedbd1';c.fillRect(x,y,w,h);c.strokeStyle=unlocked?'#171715':'#88857d';c.lineWidth=1.5;c.strokeRect(x+8,y+8,w-16,h-16);
     c.fillStyle='#171715';c.font='500 17px monospace';c.fillText(`SP / 0${index+1}`,x+25,y+39);c.textAlign='right';c.fillText(unlocked?'EARNED':'UNLOCK PENDING',x+w-25,y+39);c.textAlign='left';
     c.save();c.translate(last?x+130:x+w/2-78,y+65);c.scale(1.3,1.3);c.strokeStyle=unlocked?'#171715':'#89867e';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';for(const path of emblemPaths(badge.id)){c.stroke(new Path2D(path));}c.restore();
     c.fillStyle='#171715';c.font='800 36px Syne, sans-serif';c.fillText(badge.name,last?x+390:x+25,last?y+140:y+265,last?520:w-50);
     c.font='500 17px monospace';c.fillText(unlocked?'OBSERVED. EARNED. COLLECTED.':badge.status==='not-qualified'?'Not unlocked in these records':'More evidence needed',last?x+390:x+25,last?y+178:y+300,last?520:w-50);
   });
   c.fillStyle='#171715';c.font='500 21px monospace';c.fillText(`${f.start.slice(0,10)} — ${f.end.slice(0,10)}`,64,1632);
   c.font='500 21px sans-serif';c.fillText('Based on observed trades and current holdings.',64,1683);c.fillText(wallet ? `Holdings as of ${wallet.asOf.slice(0,10)}; prices can change.` : 'Current holdings unavailable.',64,1719,950);c.fillText('Some trades may be missing.',64,1755,950);
   if(f.address){c.font='500 17px monospace';c.fillText(f.address,64,1792,950);}
   c.fillRect(64,1812,952,2);c.font='500 20px monospace';c.fillText('On-chain data by CoinGecko',64,1858);c.textAlign='right';c.fillText('EVERY WALLET HAS A STORY.',1016,1858);c.textAlign='left';
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Image unavailable');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='solprint-wallet-legend.png';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  } catch {setError('Could not create the image.');} finally {setExporting(false);}
 }
 return <section ref={root} className="legend-reveal legend-collection legend-atelier" onClick={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} aria-label="Wallet Legends reveal">
  <div className="legend-collection-heading"><div><span className="legend-kicker">YOUR COLLECTION</span><h2>Legends, collected.</h2><p className="legend-quip">{earned.length ? `${earned.length} unlocked from observed activity.` : 'The collection starts with the records.'}</p></div><span className="legend-counter">{earned.length} / {legends.badges.length}</span></div>
  <div className="legend-grid" aria-label="Select an achievement for details">{legends.badges.map((badge,index)=><button type="button" className={`legend-tile ${badge.status==='earned'?'is-earned':'is-locked'} ${selected===badge.id?'is-selected':''}`} key={badge.id} aria-pressed={selected===badge.id} onClick={()=>setSelected(badge.id)}>
   <span className="legend-card-number" aria-hidden="true"><span>SP / 0{index+1}</span><span>↗</span></span><span className={`legend-tile-art art-${badge.id}`} aria-hidden="true"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">{emblemPaths(badge.id).map((path,i)=><path d={path} key={i}/>)}</svg></span>
   <span className="legend-tile-name">{badge.name}</span><span className="legend-tile-status">{badge.status==='earned'?'EARNED':badge.status==='not-qualified'?'NOT EARNED YET':'MORE DATA NEEDED'}</span>
  </button>)}</div>
  {active && <div className="legend-selected"><div className="legend-selected-copy"><span className="legend-selected-label">SELECTED ACHIEVEMENT</span><strong>{active.name}</strong><span>{active.status==='earned'?active.copy:active.status==='not-qualified'?'Not unlocked in these records.':'Not enough evidence yet.'}</span><span className="legend-selected-fact">{active.why}</span></div><details><summary>How it’s earned</summary><p>{active.why}</p><p>{active.rule} {active.limitations}</p>{active.signatures.map(s=><a key={s} href={`https://solscan.io/tx/${s}`} target="_blank" rel="noreferrer">Transaction {s.slice(0,8)}… ↗ </a>)}</details></div>}
  <p className="legend-meta">{data.requestedStart.slice(0,10)} — {data.requestedEnd.slice(0,10)} · {legends.partial?'Partial records':'Observed records only'} · CoinGecko</p>
  <div className="legend-footer"><label><input type="checkbox" checked={includeAddress} onChange={e=>setIncludeAddress(e.target.checked)}/> Include address in image</label><div className="legend-actions"><button type="button" onClick={download} disabled={exporting}>{exporting?'Preparing your collection…':'Download all legends ↓'}</button><a href={`https://twitter.com/intent/tweet?${new URLSearchParams({text:'Every wallet has a story. Explore your on-chain recap with SOLPRINT.'})}`} target="_blank" rel="noreferrer">Post on X ↗</a></div></div><p className="legend-meta">Your collection exports as one print. Amounts stay hidden.</p>{error && <p role="alert">{error}</p>}
 </section>;
}
