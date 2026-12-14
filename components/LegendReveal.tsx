'use client';
import {useEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import type {TradeHistory} from '../lib/wallet-history';
import type {WalletOverview} from '../lib/live-wallet';
import {withDustLegend} from '../lib/wallet-legends.mjs';
import {legendExportFields} from '../lib/legend-export.mjs';
import './Collectible.css';

type EmblemShape={path:string;fill?:boolean;weight?:number};

// Shared by the live collectible and its deterministic canvas export.
function emblemShapes(id:string):EmblemShape[]{
 const outline=(path:string,weight=3.5):EmblemShape=>({path,weight});
 const solid=(path:string):EmblemShape=>({path,fill:true});
 switch(id){
  case 'trencher':return [
   outline('M26 30L81 85',8),outline('M14 38C23 25 37 19 53 21L67 31 54 30C45 30 34 35 26 44Z',3.5),
   outline('M75 78 84 87 79 96 70 87Z',3),solid('M88 24 91 32 99 35 91 38 88 46 85 38 77 35 85 32Z'),
   solid('M29 64 31 69 36 71 31 73 29 78 27 73 22 71 27 69Z'),outline('M18 104H102',2.5),
  ];
  case 'active-days':return [
   outline('M20 32H87V100H20Z'),outline('M29 22V41M77 22V41',5),outline('M20 50H87',3),
   solid('M31 60H42V71H31Z M49 60H60V71H49Z M67 60H78V71H67Z M31 79H42V90H31Z M49 79H60V90H49Z'),
   outline('M91 16V8 M103 21 109 15 M99 33H112',3),solid('M94 64 99 72 108 74 101 80 102 89 94 85 86 89 88 80 81 74 90 72Z'),
  ];
  case 'century':return [
   outline('M60 10 70 17 82 16 88 27 100 32 102 45 110 55 106 67 109 79 99 87 96 99 83 101 73 108 61 104 49 109 39 102 26 101 22 89 12 81 15 68 10 57 17 46 18 34 30 29 36 18 49 18Z',3.5),
   outline('M60 29A30 30 0 1 1 59.99 29',3),outline('M36 50 42 44V76 M54 46V74H65V46Z M74 46V74H85V46Z',4),
   solid('M60 18 62 22 66 23 62 25 60 29 58 25 54 23 58 22Z'),
  ];
  case 'pool-hopper':return [
   outline('M12 36C12 28 22 23 34 23S56 28 56 36 46 49 34 49 12 44 12 36Z',3.5),
   outline('M63 76C63 68 73 63 85 63S107 68 107 76 97 89 85 89 63 84 63 76Z',3.5),
   outline('M18 36C18 32 25 29 34 29S50 32 50 36 43 43 34 43 18 40 18 36Z M69 76C69 72 76 69 85 69S101 72 101 76 94 83 85 83 69 80 69 76Z',2.5),
   outline('M51 36C69 30 85 39 87 55 M80 49 87 56 93 48',4),
   solid('M27 68 30 75 37 78 30 81 27 88 24 81 17 78 24 75Z'),
  ];
  default:return [
   outline('M39 42H81L86 53V93Q86 101 78 101H42Q34 101 34 93V53Z M40 42V31H80V42 M40 35H80',3.5),
   outline('M48 58A6 6 0 1 1 47.99 58 M68 55A7 7 0 1 1 67.99 55 M57 75A7 7 0 1 1 56.99 75 M72 82A5 5 0 1 1 71.99 82',3),
   solid('M31 12 34 19 41 22 34 25 31 32 28 25 21 22 28 19Z M91 51 94 57 100 60 94 63 91 69 88 63 82 60 88 57Z'),
   outline('M57 18V9 M51 14H63',3),
  ];
 }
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
     c.save();c.translate(last?x+130:x+w/2-78,y+65);c.scale(1.3,1.3);c.strokeStyle=unlocked?'#171715':'#89867e';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';for(const shape of emblemShapes(badge.id)){const path=new Path2D(shape.path);if(shape.fill){c.fillStyle=c.strokeStyle;c.fill(path);}else{c.lineWidth=shape.weight ?? 3.5;c.stroke(path);}}c.restore();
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
   <span className="legend-card-number" aria-hidden="true"><span>SP / 0{index+1}</span><span>↗</span></span><span className={`legend-tile-art art-${badge.id}`} aria-hidden="true"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">{emblemShapes(badge.id).map((shape,i)=><path d={shape.path} key={i} fill={shape.fill?'currentColor':'none'} stroke={shape.fill?'none':'currentColor'} strokeWidth={shape.weight ?? 3.5}/>)}</svg></span>
   <span className="legend-tile-name">{badge.name}</span><span className="legend-tile-status">{badge.status==='earned'?'EARNED':badge.status==='not-qualified'?'NOT EARNED YET':'MORE DATA NEEDED'}</span>
  </button>)}</div>
  {active && <div className="legend-selected"><div className="legend-selected-copy"><span className="legend-selected-label">SELECTED ACHIEVEMENT</span><strong>{active.name}</strong><span>{active.status==='earned'?active.copy:active.status==='not-qualified'?'Not unlocked in these records.':'Not enough evidence yet.'}</span><span className="legend-selected-fact">{active.why}</span></div><details><summary>How it’s earned</summary><p>{active.why}</p><p>{active.rule} {active.limitations}</p>{active.signatures.map(s=><a key={s} href={`https://solscan.io/tx/${s}`} target="_blank" rel="noreferrer">Transaction {s.slice(0,8)}… ↗ </a>)}</details></div>}
  <p className="legend-meta">{data.requestedStart.slice(0,10)} — {data.requestedEnd.slice(0,10)} · {legends.partial?'Partial records':'Observed records only'} · CoinGecko</p>
  <div className="legend-footer"><label><input type="checkbox" checked={includeAddress} onChange={e=>setIncludeAddress(e.target.checked)}/> Include address in image</label><div className="legend-actions"><button type="button" onClick={download} disabled={exporting}>{exporting?'Preparing your collection…':'Download all legends ↓'}</button><a href={`https://twitter.com/intent/tweet?${new URLSearchParams({text:'Every wallet has a story. Explore your on-chain recap with SOLPRINT.'})}`} target="_blank" rel="noreferrer">Post on X ↗</a></div></div><p className="legend-meta">Your collection exports as one print. Amounts stay hidden.</p>{error && <p role="alert">{error}</p>}
 </section>;
}
