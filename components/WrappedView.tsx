'use client';
import {tokenLabel} from '../lib/token-label';
import {venueLogo} from '../lib/venue-logo';

import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import TokenAvatar from './TokenAvatar';
import {useRouter} from 'next/navigation';
import {gsap} from 'gsap';
import type {TradeHistory} from '../lib/wallet-history';
import type {TradePeriod} from '../lib/trade-period.mjs';
import ActivityCalendar from './ActivityCalendar';
import GekkoLoading from './GekkoLoading';
import ShareCard from './ShareCard';
import DownloadChapter from './DownloadChapter';
import {CustomEase} from 'gsap/CustomEase';
import './StoryCinema.css';
gsap.registerPlugin(CustomEase);
CustomEase.create('storyReveal','0.16,1,0.3,1');
import LegendReveal from './LegendReveal';
import ReceiptDownload from './ReceiptDownload';
import RecapAtmosphere from './RecapAtmosphere';
import RecapAudio from './RecapAudio';

import {readLastRecap,saveLastRecap} from '../lib/last-recap';
import type {WalletOverview} from '../lib/live-wallet';

const names:Record<TradePeriod,string> = {week:'Last 7 days','30days':'Last 30 days',month:'Month to date',year:'Year to date',oneyear:'Last year'};
const colors = ['ink','acid','paper','ink','violet','paper','ink','ink'];
const FINAL = colors.length-1;
const VISIBLE_CHAPTERS=[0,1,3,4,5,6,7];

export default function WrappedView({address,period,replay=false}:{address:string;period:TradePeriod;replay?:boolean}) {
  const router = useRouter();
  const [data,setData] = useState<TradeHistory|null>(null);
  const [error,setError] = useState('');
  const [wallet,setWallet] = useState<WalletOverview|null>(null);
  const [storageIssue,setStorageIssue] = useState(false);
  const [chapter,setChapter] = useState(0);
  const [reducedMotion,setReducedMotion] = useState(true);
  const [ambient,setAmbient] = useState(true);
  const [autoplay,setAutoplay] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const playbackTween = useRef<gsap.core.Tween|null>(null);
  const autoplayRef = useRef(false);
  const touchStart = useRef<number|null>(null);
  const ignoreClick = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const navigationRef = useRef<gsap.core.Tween|null>(null);
  const chapterRef = useRef(0);
  const directionRef = useRef(1);
  const rankingRef = useRef<HTMLOListElement>(null);
  const walletUrl = '/';

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {setReducedMotion(query.matches); if(query.matches)setAutoplay(false);};
    update();
    if (!query.matches) setAutoplay(true);
    query.addEventListener('change',update);
    return () => query.removeEventListener('change',update);
  },[]);

  useEffect(() => {
    if(replay) {const saved=readLastRecap();if(saved && saved.address===address){setData(saved.history);setWallet(saved.wallet);}else setError('The saved recap is unavailable on this device.');return;}
    const controller = new AbortController();
    fetch(`/api/wallet/${encodeURIComponent(address)}/history?period=${period}`,{signal:controller.signal})
      .then(async response => {const body = await response.json();if (!response.ok) throw new Error(body.error || 'Recap unavailable.');return body as TradeHistory;})
      .then(history=>{if(controller.signal.aborted)return;setData(history);setStorageIssue(!saveLastRecap(address,history,null));
        void fetch(`/api/wallet/${encodeURIComponent(address)}`,{signal:controller.signal}).then(async response=>{if(!response.ok)throw new Error();return response.json() as Promise<WalletOverview>;}).then(snapshot=>{if(controller.signal.aborted)return;setWallet(snapshot);setStorageIssue(!saveLastRecap(address,history,snapshot));}).catch(()=>{});
      })
      .catch(cause => {if (cause.name !== 'AbortError') setError(cause.message);});
    return () => controller.abort();
  },[address,period,replay]);

  const go = useCallback((direction:number) => {
    let next=Math.min(FINAL,Math.max(0,chapterRef.current+direction));
    if(next===2)next=direction>0?3:1;
    if(next===chapterRef.current)return;
    chapterRef.current=next;
    directionRef.current=direction>0?1:-1;
    playbackTween.current?.pause();
    navigationRef.current?.kill();
    const root=stageRef.current;
    if(!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches){setChapter(next);return;}
    navigationRef.current=gsap.to(root,{xPercent:-directionRef.current*4,opacity:0,duration:.22,ease:'power2.in',onComplete:()=>{gsap.set(root,{opacity:1,xPercent:0});setChapter(next);}});
  },[]);
  useEffect(()=>()=>{navigationRef.current?.kill();},[]);

  useEffect(() => {
    const bar=progressRef.current;
    if (!data || !bar || chapter===FINAL) return;
    const durations=[7,11,11,11,18,16,20];
    const tween=gsap.fromTo(bar,{scaleX:0},{scaleX:1,duration:durations[chapter],ease:'none',paused:true,onComplete:()=>go(1)});
    playbackTween.current=tween;
    const visibility=()=>{if(document.hidden)tween.pause();else if(autoplayRef.current)tween.resume();};
    document.addEventListener('visibilitychange',visibility);
    return ()=>{document.removeEventListener('visibilitychange',visibility);tween.kill();if(playbackTween.current===tween)playbackTween.current=null;};
  },[data,chapter,reducedMotion,go]);

  useEffect(()=>{
    autoplayRef.current=autoplay;
    if(autoplay && !document.hidden)playbackTween.current?.resume();
    else playbackTween.current?.pause();
  },[autoplay,chapter,data,reducedMotion]);

  useEffect(() => {
    const onKey = (event:KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('button,a,input,[role="button"],.wrapped-ranking,.calendar-scroll')) return;
      if (event.key === 'ArrowRight') {event.preventDefault();go(1);}
      if (event.key === 'ArrowLeft') {event.preventDefault();go(-1);}
      if (event.key === 'Escape') router.push(walletUrl);
    };
    window.addEventListener('keydown',onKey);
    return () => window.removeEventListener('keydown',onKey);
  },[go,router,walletUrl]);

  useEffect(() => {
    const root=stageRef.current;if(!data || !root)return;
    window.scrollTo({top:0,behavior:'instant'});
    if(rankingRef.current)rankingRef.current.scrollLeft=0;
    const context=gsap.context(()=>{
      gsap.set(root,{xPercent:0,opacity:1});
      if(reducedMotion)return;
      const timeline=gsap.timeline({defaults:{ease:'storyReveal'}});
      timeline.fromTo(root,{xPercent:directionRef.current*5,opacity:0},{xPercent:0,opacity:1,duration:.65},0);
      const title=root.querySelectorAll('.story-title-word');
      if(title.length)timeline.from(title,{yPercent:chapter===1?65:110,rotation:0,duration:1,stagger:.06},.06);
      const count=root.querySelector<HTMLElement>('.story-count');
      if(count){
        const end=Number(count.dataset.count),formatter=new Intl.NumberFormat('en-US');
        const proxy={value:0};let lastValue=-1,lastUpdate=-Infinity;
        timeline.to(proxy,{value:end,duration:1.6,onUpdate:()=>{
          const value=Math.round(proxy.value),now=performance.now();
          if(value!==lastValue && (now-lastUpdate>=33 || value===end)){
            count.textContent=formatter.format(value);lastValue=value;lastUpdate=now;
          }
        }},.2);
      }
      const rows=root.querySelectorAll('.wrapped-ranking li,.drift-grid article,.legend-tile');
      if(rows.length)timeline.from(rows,{x:chapter===3?80:chapter===1?24:0,y:chapter===3||chapter===1?0:45,opacity:0,duration:chapter===1?1:.85,stagger:.12},.2);
      const art=root.querySelector('.chapter-art');
      if(art)timeline.from(art,{scale:chapter===0?.8:1,y:chapter===2?60:0,opacity:0,duration:1.35},.05);
      if(chapter===1)timeline.from('.token-art-item',{y:30,opacity:0,duration:1.05,stagger:.14,ease:'power3.out'},.28);
      const receipt=root.querySelector('.story-receipt');
      if(receipt)timeline.from(receipt,{y:-80,rotation:-4,opacity:0,duration:1.1},.12);
      const calendar=root.querySelector('.activity-calendar');
      if(calendar)timeline.from(calendar,{y:35,opacity:0,duration:.9},.3);
      const visibility=()=>document.hidden?timeline.pause():timeline.resume();
      document.addEventListener('visibilitychange',visibility);
      return()=>{document.removeEventListener('visibilitychange',visibility);if(count)count.textContent=Number(count.dataset.count).toLocaleString('en-US');};
    },root);
    return()=>context.revert();
  },[data,chapter,reducedMotion]);

  useEffect(()=>{
    const root=stageRef.current;
    if(!data || !root || chapter!==1 || !ambient || reducedMotion)return;
    const ctx=gsap.context(()=>{
      const avatars=gsap.utils.toArray<HTMLElement>('.wrapped-ranking .token-avatar');
      const tweens=avatars.map((avatar,index)=>gsap.to(avatar,{y:-3,duration:2.8+index*.35,ease:'sine.inOut',repeat:-1,yoyo:true,paused:true}));
      let visible=false;
      const update=()=>tweens.forEach(tween=>document.hidden||!visible?tween.pause():tween.resume());
      const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? false;update();},{threshold:.1});
      observer.observe(root);document.addEventListener('visibilitychange',update);
      return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
    },root);
    return()=>ctx.revert();
  },[data,chapter,ambient,reducedMotion]);

  useEffect(()=>{
    const root=stageRef.current;
    if (!data || !root) return;
    let visible=false;
    const update=()=>{root.dataset.motion=visible && !document.hidden ? 'running' : 'paused';};
    const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting ?? false;update();},{threshold:.1});
    observer.observe(root);document.addEventListener('visibilitychange',update);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
  },[data]);

  if (!data) return <main className="wrapped-loading">
    <Image src="/brand/lockup-ink.svg" alt="SOLPRINT" width={550} height={110}/>
    <h1>{error ? 'This edition could not be printed.' : 'Setting the type.'}</h1>
    {error ? <p role="alert">{error}</p> : <GekkoLoading detail={`Reading CoinGecko trade records for ${names[period].toLowerCase()}. The one-year scan can take longer and may have partial coverage.`} />}
    <Link href={walletUrl}>Back to home ↗</Link>
  </main>;

  const partial = data.coverage.retrieval === 'partial';
  const range = `${new Date(data.requestedStart).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})} — ${new Date(data.requestedEnd).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}`;
  const slides:{
    label:string;title:string;figure:string;unit:string;body:string;calendar?:boolean; drift?:boolean; receipt?:boolean; legend?:boolean; gains?:boolean;
    items?:{id:string;count:number;kind:'token'|'venue';volumeUsd:string|null;pricedRecords:number;records:number}[];
  }[] = [
    {label:'THE HOOK',title:'Every trade leaves a trace.',figure:data.transactions.toLocaleString(),unit:'observed trade transactions',body:'Observed trades, each a little part of your story. Based on CoinGecko pool records; some activity may be missing.'},
    {label:'TOP TOKENS',title:'Your favourite tokens.',figure:'',unit:'',body:'Based on transactions in CoinGecko pool records. Routed trades can include intermediary tokens.',items:data.topTraded.map(item=>({id:item.mint,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'token'}))},
    {label:'YOUR COLLECTION',title:'The Meme Museum.',figure:'',unit:'',body:`Observed transactions involving currently classified tokens. ${data.insights.unknown} of ${data.insights.eligible} observed mints remain unknown; a transaction can appear in multiple categories.`,drift:true},
    {label:'FAVORITE DEX VENUES',title:'Different routes. Your rhythm.',figure:'',unit:'',body:'DEX pool venues found in indexed records. A pool venue is not necessarily the app or aggregator used.',items:data.topVenues.map(item=>({id:item.dex,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'venue'}))},
    {label:'THE CALENDAR',title:'You showed up.',figure:data.activeDaysUtc.toLocaleString(),unit:'days with observed pool trades',body:'',calendar:true},
    {label:'THE COINGECKO RECEIPT',title:'Your year, itemized.',figure:'',unit:'',body:'Observed pool records, not a complete wallet history. Routed legs can include intermediary mints.',receipt:true},
    {label:'ACHIEVEMENTS',title:'Your legends.',figure:'',unit:'',body:'',legend:true},
    {label:'YOUR EDITION',title:'Your story, in the making.',figure:'',unit:'',body:`CoinGecko trade records · ${range} · fetched ${new Date(data.asOf).toUTCString()}. Profit and loss is not available for this period.`},
  ];
  const slide = slides[chapter];

  return <main className={`wrapped-player wrapped-${colors[chapter]} wrapped-chapter-${chapter}${chapter === FINAL ? ' wrapped-final' : ''}`}
    onPointerDownCapture={event=>{if (!(event.target instanceof Element && event.target.closest('[data-playback-control]'))) setAutoplay(false);}}
    onFocusCapture={event=>{if (!(event.target instanceof Element && event.target.closest('[data-playback-control]'))) setAutoplay(false);}}
    onWheelCapture={()=>setAutoplay(false)}
    onKeyDownCapture={event=>{if (!(event.target instanceof Element && event.target.closest('[data-playback-control]'))) setAutoplay(false);}}>
    <div className="wrapped-top">
      <Link href={walletUrl} aria-label="Exit recap and return home">← Exit</Link>
      <span>SOLPRINT / {replay ? 'SAVED RECAP' : names[period].toUpperCase()}</span>
      <div className="playback-controls"><RecapAudio/><button type="button" data-playback-control onClick={()=>setAutoplay(value=>!value)} disabled={chapter===FINAL} aria-label={autoplay ? "Pause automatic slide playback" : "Play automatic slide playback"}><svg viewBox="0 0 24 24" aria-hidden="true">{autoplay ? <path d="M8 5v14M16 5v14"/> : <path d="m9 5 10 7-10 7z"/>}</svg><span>Story {autoplay ? "pause" : "play"}</span></button></div>
    </div>
    <div className="wrapped-progress" aria-label={`Chapter ${VISIBLE_CHAPTERS.indexOf(chapter)+1} of ${VISIBLE_CHAPTERS.length}`}>{VISIBLE_CHAPTERS.map(index=><span key={index} className={index<chapter ? 'filled' : ''}>{index===chapter && chapter!==FINAL && <span key={chapter} ref={progressRef} className="wrapped-progress-current"/>}{index===FINAL && chapter===FINAL && <span className="wrapped-progress-current is-complete"/>}</span>)}</div>
    <div className="wrapped-stage" ref={stageRef} onClick={event => {
       if (ignoreClick.current) {ignoreClick.current=false;return;}
       if (event.target instanceof Element && event.target.closest('button,a,.wrapped-ranking,.activity-calendar,.story-evidence,.legend-reveal,.recap-insight')) return;
      go(event.clientX < window.innerWidth/2 ? -1 : 1);
    }} onTouchStart={event=>{touchStart.current=event.touches[0].clientX;}} onTouchEnd={event=>{
      if (touchStart.current === null) return;
      const delta = event.changedTouches[0].clientX-touchStart.current;
      touchStart.current=null;
      if (Math.abs(delta)>50) {ignoreClick.current=true;window.setTimeout(()=>{ignoreClick.current=false;},500);go(delta<0 ? 1 : -1);}
    }}>
      {chapter !== FINAL && <RecapAtmosphere key={chapter} chapter={chapter} data={data} animate={ambient}/>}
      <div className="wrapped-copy" aria-live="polite">
        {chapter !== FINAL && !slide.legend && <><span className="wrapped-label">{slide.label}</span><h1 aria-label={slide.title}>{slide.title.split(' ').map((word,index)=><span className="story-title-mask" aria-hidden="true" key={`${word}-${index}`}><span className="story-title-word">{word}</span></span>)}</h1></>}
         {slide.figure && <div className="wrapped-figure"><span aria-label={slide.figure}><span className="story-count" aria-hidden="true" data-count={slide.figure.replaceAll(',','')}>{slide.figure}</span></span><small>{slide.unit}</small></div>}
         {slide.items && <ol className="wrapped-ranking" ref={rankingRef} aria-label="Ranked cards; scroll horizontally for more" tabIndex={0}
           onClick={event=>event.stopPropagation()}
           onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
           {slide.items.length ? slide.items.map((item,index)=>{
           const meta = item.kind === 'token' ? data.tokenMetadata[item.id] : null;
           return <li key={item.id}>
             <span className="card-confetti" aria-hidden="true"><i/><i/><i/><i/><i/></span>
             <span className="rank-index">{String(index+1).padStart(2,'0')}<span className="rank-type"> / {index === 0 && item.kind === 'token' ? 'MOST SEEN' : item.kind === 'venue' ? 'DEX POOL' : 'TOKEN'}</span></span>
             <TokenAvatar imageUrl={item.kind === 'venue' ? venueLogo(item.id) : meta?.imageUrl} label={meta?.symbol || item.id} size={58} />
             <span className="rank-name">{meta?.coinId && meta.listing === 'verified'
               ? <a href={`https://www.coingecko.com/en/coins/${meta.coinId}`} target="_blank" rel="noreferrer">{meta.symbol || `${item.id.slice(0,8)}…`} ↗</a>
               : item.kind === 'venue' ? item.id.replaceAll('_',' ') : meta?.symbol || `${item.id.slice(0,8)}…`}
               {item.kind === 'token' && <small>{meta?.category === 'meme' ? 'Meme · CoinGecko' : meta?.category === 'rwa' ? 'RWA · CoinGecko' : `${item.id.slice(0,8)}…${item.id.slice(-4)}`}</small>}
             </span>
             <strong>{item.count}<small>observed trade transactions</small></strong>
           </li>;
         }) : <li>No classified meme mints or venue records are available for this view.</li>}</ol>}
          {slide.drift && <div className="recap-insight drift-grid">{(['meme','rwa'] as const).map(kind=><article key={kind}><span>{kind==='meme'?'MEMECOINS':'RWA'}</span><strong>{data.insights.categories[kind] ? data.insights.categories[kind].toLocaleString() : '—'}</strong><small>{data.insights.categories[kind] ? 'observed transactions · current classification' : 'No classified mints found in checked records'}</small></article>)}</div>}
          {slide.gains && <div className="recap-insight pnl-extremes yearly-extremes"><div><span>TOP GAIN THIS YEAR</span><strong>Not available</strong></div><div><span>TOP LOSS THIS YEAR</span><strong>Not available</strong></div></div>}
          {slide.receipt && <div className="recap-insight story-receipt"><div><span>SOLPRINT / TRADE RECEIPT</span><strong>{range}</strong></div><dl><div><dt>Trade transactions</dt><dd>{data.transactions.toLocaleString()}</dd></div><div><dt>Active days</dt><dd>{data.activeDaysUtc.toLocaleString()}</dd></div><div><dt>Non-quote mints</dt><dd>{data.insights.eligible.toLocaleString()}</dd></div><div><dt>Most-seen token</dt><dd>{data.topTraded[0] ? tokenLabel(data.tokenMetadata[data.topTraded[0].mint]?.name,data.tokenMetadata[data.topTraded[0].mint]?.symbol,data.topTraded[0].mint) : 'Unavailable'}</dd></div><div><dt>Top pool venue</dt><dd>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</dd></div></dl><small>COINGECKO · {partial?'PARTIAL RETRIEVAL':'SOME TRADES MAY BE MISSING'} · AS OF {new Date(data.asOf).toUTCString()}</small></div>}
          {slide.receipt && <ReceiptDownload data={data}/>}
          {slide.calendar && <ActivityCalendar start={data.requestedStart} end={data.requestedEnd} activity={data.dailyActivity} onInteract={()=>{}}/>}
        {slide.legend && <LegendReveal data={data} wallet={wallet} address={address} animate={ambient} />}
        {chapter !== FINAL && !slide.legend && slide.body && <p>{slide.body}</p>}
        {slide.calendar && data.busiestHourUtc && <p className="busiest-hour">Most active observed hour: <strong>{String(data.busiestHourUtc.hour).padStart(2,'0')}:00–{String((data.busiestHourUtc.hour+1)%24).padStart(2,'0')}:00 UTC</strong> · {data.busiestHourUtc.transactions.toLocaleString()} observed transactions. Missing trades may change this result.</p>}
        {chapter === FINAL && <div className="story-evidence" onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
          <section className="recap-overview"><span>YOUR YEAR / OBSERVED</span><h1>Your year, at a glance.</h1><div className="overview-grid"><div><strong>{data.transactions.toLocaleString()}</strong><small>observed trade transactions</small></div><div><strong>{data.activeDaysUtc.toLocaleString()}</strong><small>active days</small></div><div><strong>{data.insights.eligible.toLocaleString()}</strong><small>non-quote mints</small></div><div><strong>{data.legends.badges.filter(b=>b.status==='earned').length}</strong><small>achievements earned</small></div></div><p>Most-seen token: <b>{data.topTraded[0] ? data.tokenMetadata[data.topTraded[0].mint]?.symbol || `${data.topTraded[0].mint.slice(0,8)}…` : 'Unavailable'}</b> · Top DEX pool venue: <b>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</b></p><small>{range} · {partial?'Some records unavailable':'Some trades may be missing'} · CoinGecko</small></section>

          {storageIssue && <p role="status">This recap could not be saved on this device.</p>}
          <ShareCard data={data} />
          {wallet && <p className="snapshot-link">Current holdings and balances are available on <a href={`https://solscan.io/account/${encodeURIComponent(address)}`} target="_blank" rel="noreferrer">Solscan ↗</a>.</p>}

          <details className="evidence-details"><summary>Data &amp; transaction evidence <span aria-hidden="true">+</span></summary>
          <p>CoinGecko trade records · {range} · fetched {new Date(data.asOf).toUTCString()}. {partial ? 'Retrieval is partial.' : 'Some trades may be missing.'} PnL for this reporting period is unavailable; separately displayed all-time token estimates have unverified cost-basis and transfer coverage.</p>
          <p>Latest {data.recent.length} returned pool records. Multiple records may share a transaction; this is not a complete transaction history.</p>
          {data.recent.length > 0 ? <ul>{data.recent.map(trade=><li key={trade.id}>
            <span>{new Date(trade.timestamp).toUTCString()} · {trade.dex || 'Unknown pool venue'}</span>
            <a href={`https://solscan.io/tx/${trade.signature}`} target="_blank" rel="noreferrer">View transaction ↗</a>
          </li>)}</ul> : <p>No indexed trade records were returned.</p>}
          </details>
        </div>}
      </div>
    </div>
    <div className="wrapped-bottom">
      <span>{range} · {partial ? 'PARTIAL RETRIEVAL' : 'SOME TRADES MAY BE MISSING'} · COINGECKO · {VISIBLE_CHAPTERS.indexOf(chapter)+1} / {VISIBLE_CHAPTERS.length}</span>
      <div><button type="button" onClick={()=>setAmbient(value=>!value)} aria-pressed={!ambient} aria-label={ambient?"Pause ambient artwork":"Resume ambient artwork"}>{ambient?"Motion on":"Motion off"}</button>{!slide.legend && !slide.receipt && <DownloadChapter chapter={chapter} range={range} partial={partial} slide={{...slide,figure:slide.gains?'Unavailable':slide.figure,unit:slide.gains?'Top gain and top loss this year':slide.unit,items:slide.drift?[{name:'Memecoins',count:data.insights.categories.meme},{name:'RWA',count:data.insights.categories.rwa}]:slide.items?.map(item=>({name:item.kind === 'venue' ? item.id.replaceAll('_',' ') : tokenLabel(data.tokenMetadata[item.id]?.name,data.tokenMetadata[item.id]?.symbol,item.id),count:item.count}))}} />}<button type="button" onClick={()=>go(FINAL-chapterRef.current)} disabled={chapter===FINAL}>Finale ↗</button><button type="button" onClick={()=>go(-1)} disabled={chapter===0} aria-label="Previous chapter">←</button><button type="button" onClick={()=>go(1)} disabled={chapter===FINAL} aria-label="Next chapter">→</button></div>
    </div>
  </main>;
}
