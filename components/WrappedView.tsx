'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {useRouter} from 'next/navigation';
import {animate,createScope,stagger} from 'animejs';
import type {TradeHistory} from '../lib/wallet-history';
import type {TradePeriod} from '../lib/trade-period.mjs';
import ActivityCalendar from './ActivityCalendar';

const names:Record<TradePeriod,string> = {week:'Last 7 UTC days',month:'Month to date',year:'Year to date'};
const colors = ['guava','acid','violet','orange','acid','guava','paper','paper','ink'];
const FINAL = colors.length-1;

export default function WrappedView({address,period}:{address:string;period:TradePeriod}) {
  const router = useRouter();
  const [data,setData] = useState<TradeHistory|null>(null);
  const [error,setError] = useState('');
  const [chapter,setChapter] = useState(0);
  const [paused,setPaused] = useState(false);
  const [reducedMotion,setReducedMotion] = useState(false);
  const touchStart = useRef<number|null>(null);
  const ignoreClick = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const rankingRef = useRef<HTMLOListElement>(null);
  const walletUrl = `/wallet/${encodeURIComponent(address)}`;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {setReducedMotion(query.matches);if (query.matches) setPaused(true);};
    update();
    query.addEventListener('change',update);
    return () => query.removeEventListener('change',update);
  },[]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/wallet/${encodeURIComponent(address)}/history?period=${period}`,{signal:controller.signal})
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Recap unavailable.');
        setData(body);
      })
      .catch(cause => {if (cause.name !== 'AbortError') setError(cause.message);});
    return () => controller.abort();
  },[address,period]);

  const go = useCallback((direction:number) => {
    setChapter(current => Math.min(FINAL,Math.max(0,current+direction)));
  },[]);

  useEffect(() => {
    const onKey = (event:KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('button,a,input,[role="button"],.wrapped-ranking,.calendar-scroll')) return;
      if (event.key === 'ArrowRight') {event.preventDefault();setPaused(true);go(1);}
      if (event.key === 'ArrowLeft') {event.preventDefault();setPaused(true);go(-1);}
      if (event.key === 'Escape') router.push(walletUrl);
    };
    const onHidden = () => {if (document.hidden) setPaused(true);};
    window.addEventListener('keydown',onKey);
    document.addEventListener('visibilitychange',onHidden);
    return () => {window.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onHidden);};
  },[go,router,walletUrl]);

  useEffect(() => {
    if (!data || paused || reducedMotion || chapter === FINAL) return;
    const timer = window.setTimeout(()=>go(1),[1,2,3,4,5,7].includes(chapter) ? 15000 : 7000);
    return () => window.clearTimeout(timer);
  },[data,paused,reducedMotion,chapter,go]);

  useEffect(() => {
    const root = stageRef.current;
    if (!data || !root) return;
    if (rankingRef.current) rankingRef.current.scrollLeft = 0;
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
    const scope = createScope({root}).add(() => {
      const title = root.querySelector('.wrapped-copy h1');
      const cards = root.querySelectorAll('.wrapped-ranking li');
      if (title && cards.length === 0) {
        animate(title,{
          clipPath:['inset(0 18% 0 0)','inset(0 0% 0 0)'],
          duration:520,
          ease:'outExpo',
        });
      }
      if (cards.length) {
        animate(cards,{
          translateX:[28,0],
          opacity:[0.65,1],
          duration:430,
          delay:stagger(75),
          ease:'outExpo',
        });
      }
    });
    return () => scope.revert();
  },[data,chapter,reducedMotion]);

  if (!data) return <main className="wrapped-loading">
    <Image src="/brand/lockup-ink.svg" alt="SOLPRINT" width={550} height={110}/>
    <h1>{error ? 'This edition could not be printed.' : 'Setting the type.'}</h1>
    <p role={error ? 'alert' : 'status'}>{error || `Reading CoinGecko trade records for ${names[period].toLowerCase()}. Year-to-date can take longer and may have partial coverage.`}</p>
    <Link href={walletUrl}>Back to wallet ↗</Link>
  </main>;

  const partial = data.coverage.retrieval === 'partial';
  const range = `${new Date(data.requestedStart).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})} — ${new Date(data.requestedEnd).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}`;
  const slides:{
    label:string;title:string;figure:string;unit:string;body:string;calendar?:boolean;
    items?:{id:string;count:number;kind:'token'|'venue';volumeUsd:string|null;pricedRecords:number;records:number}[];
  }[] = [
    {label:'01 / THE FIRST IMPRESSION',title:'Your trading footprint, on paper.',figure:data.records.toLocaleString(),unit:'indexed trade records',body:`Across ${names[period].toLowerCase()}, CoinGecko returned ${data.records.toLocaleString()} pool-trade records in ${data.transactions.toLocaleString()} distinct transaction signatures. These are not a count of unique swaps.`},
    {label:'02 / MOST TRADED',title:'Your most-seen tokens.',figure:'',unit:'',body:'Ranked by distinct transaction signatures involving the token in returned pool records. Wrapped SOL and USDC are excluded. Multi-hop routes may count intermediary tokens.',items:data.topTraded.map(item=>({id:item.mint,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'token'}))},
    {label:'03 / MOST RECEIVED',title:'The tokens coming in.',figure:'',unit:'',body:'Received means this token is on the incoming side of an indexed pool trade. It is not necessarily a final purchase or a current holding.',items:data.topReceived.map(item=>({id:item.mint,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'token'}))},
    {label:'04 / MOST SENT',title:'The tokens going out.',figure:'',unit:'',body:'Sent means this token is on the outgoing side of an indexed pool trade. It is not necessarily a completed sale or a realized loss.',items:data.topSent.map(item=>({id:item.mint,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'token'}))},
    {label:'05 / THE VENUES',title:'Where the pools were.',figure:'',unit:'',body:'These are DEX pool identifiers, not the wallet app or aggregator used. We only show pool venues present in CoinGecko trade records.',items:data.topVenues.map(item=>({id:item.dex,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'venue'}))},
    {label:'06 / THE CALENDAR',title:'The days you showed up.',figure:data.activeDaysUtc.toLocaleString(),unit:'UTC days with returned trades',body:`From ${range}. Tap or focus a day to inspect its observed transaction count.`,calendar:true},
    {label:'07 / THE HOUR',title:'When the ink was busiest.',figure:data.busiestHourUtc ? `${String(data.busiestHourUtc.hour).padStart(2,'0')}:00` : '—',unit:'UTC · busiest observed hour',body:data.busiestHourUtc ? `${data.busiestHourUtc.records} indexed records fell within this UTC hour. Multiple pool legs can belong to the same transaction.` : 'No timestamped trade records were returned for this period.'},
    {label:'08 / THE PROOF',title:partial ? 'Some pages are missing.' : 'The pages we could read.',figure:`${data.coverage.windowsExhausted}/${data.coverage.windowsRequested}`,unit:'date windows with final cursors',body:partial ? `${data.coverage.windowsCapped} windows reached the two-page cap; ${data.coverage.windowsFailed} failed. All figures in this edition are observed minimums, not period totals.` : `All requested date windows reached their final cursor in ${data.coverage.requests} API calls. CoinGecko indexing completeness remains unknown.`},
    {label:'09 / YOUR EDITION',title:'A story with its sources attached.',figure:'SOLPRINT',unit:'YOUR CHAIN. YOUR EDITION.',body:`Observed CoinGecko trade records · ${range} · As of ${new Date(data.asOf).toUTCString()}. Realized and unrealized profit/loss require cost basis and validated holdings and are not available from these trade records. No ownership claim or complete transaction history is implied.`},
  ];
  const slide = slides[chapter];

  return <main className={`wrapped-player wrapped-${colors[chapter]}`} onFocusCapture={()=>setPaused(true)}>
    <div className="wrapped-top">
      <Link href={walletUrl} aria-label="Exit recap and return to wallet">← Exit</Link>
      <span>SOLPRINT / {names[period].toUpperCase()}</span>
      <button type="button" disabled={reducedMotion} onClick={()=>setPaused(value=>!value)} aria-label={reducedMotion ? 'Automatic advancement disabled by reduced-motion preference' : paused ? 'Resume automatic advancement' : 'Pause automatic advancement'}>{reducedMotion ? 'Manual' : paused ? 'Play ▶' : 'Pause ‖'}</button>
    </div>
    <div className="wrapped-progress" aria-label={`Chapter ${chapter+1} of ${slides.length}`}>{slides.map((_,index)=><span key={index} className={index<=chapter ? 'filled' : ''}/>)}</div>
    <div className="wrapped-stage" ref={stageRef} onClick={event => {
       if (ignoreClick.current) {ignoreClick.current=false;return;}
       if (event.target instanceof Element && event.target.closest('button,a,.wrapped-ranking,.activity-calendar')) return;
      setPaused(true);
      go(event.clientX < window.innerWidth/2 ? -1 : 1);
    }} onTouchStart={event=>{touchStart.current=event.touches[0].clientX;}} onTouchEnd={event=>{
      if (touchStart.current === null) return;
      const delta = event.changedTouches[0].clientX-touchStart.current;
      touchStart.current=null;
      if (Math.abs(delta)>50) {ignoreClick.current=true;window.setTimeout(()=>{ignoreClick.current=false;},500);setPaused(true);go(delta<0 ? 1 : -1);}
    }}>
      <div className="wrapped-art" aria-hidden="true"><span/><span/><span/></div>
      <div className="wrapped-copy" aria-live="polite">
        <span className="wrapped-label">{slide.label}</span>
        <h1>{slide.title}</h1>
         {slide.figure && <div className="wrapped-figure">{slide.figure}<small>{slide.unit}</small></div>}
         {slide.items && <ol className="wrapped-ranking" ref={rankingRef} aria-label="Swipe or scroll to view ranked cards" tabIndex={0}
           onClick={event=>event.stopPropagation()} onPointerDown={()=>setPaused(true)}
           onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
           {slide.items.length ? slide.items.map((item,index)=>{
           const meta = item.kind === 'token' ? data.tokenMetadata[item.id] : null;
           return <li key={item.id}>
             <span className="rank-index">{String(index+1).padStart(2,'0')} / {item.kind === 'venue' ? 'DEX POOL' : 'TOKEN'}</span>
             {meta?.imageUrl ? <Image unoptimized src={meta.imageUrl} alt="" width={58} height={58} /> : <span className="rank-icon" aria-hidden="true">{(meta?.symbol || item.id).slice(0,2).toUpperCase()}</span>}
             <span className="rank-name">{meta?.coinId && meta.listing === 'verified'
               ? <a href={`https://www.coingecko.com/en/coins/${meta.coinId}`} target="_blank" rel="noreferrer">{meta.name || meta.symbol || item.id.slice(0,8)} ↗</a>
               : item.kind === 'venue' ? item.id.replaceAll('_',' ') : meta?.name || `${item.id.slice(0,8)}…`}
               {item.kind === 'token' && <small>{meta?.category === 'meme' ? 'Meme · CoinGecko' : meta?.category === 'rwa' ? 'RWA · CoinGecko' : `${item.id.slice(0,8)}…${item.id.slice(-4)}`}</small>}
             </span>
             <strong>{item.count}<small>observed trade transactions involving this {item.kind === 'venue' ? 'DEX pool' : 'token'}</small></strong>
             <span className="rank-volume">{item.volumeUsd ? `${item.volumeUsd} observed pool-trade USD` : 'USD amount unavailable'}<small>{item.pricedRecords} of {item.records} pool records have USD values; multi-hop records can overlap</small></span>
           </li>;
         }) : <li>No indexed trade records for this ranking.</li>}</ol>}
          {slide.calendar && <ActivityCalendar start={data.requestedStart} end={data.requestedEnd} activity={data.dailyActivity} onInteract={()=>setPaused(true)}/>}
        <p>{slide.body}</p>
      </div>
    </div>
    <div className="wrapped-bottom">
      <span>{partial ? 'PARTIAL RETRIEVAL' : 'PROVIDER COVERAGE UNKNOWN'} · COINGECKO · {chapter+1} / {slides.length}</span>
      <div><button type="button" onClick={()=>{setPaused(true);setChapter(7);}} disabled={chapter>=7}>Skip to proof</button><button type="button" onClick={()=>{setPaused(true);go(-1);}} disabled={chapter===0} aria-label="Previous chapter">←</button><button type="button" onClick={()=>{setPaused(true);go(1);}} disabled={chapter===FINAL} aria-label="Next chapter">→</button></div>
    </div>
  </main>;
}
