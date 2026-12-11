'use client';

import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import TokenAvatar from './TokenAvatar';
import {useRouter} from 'next/navigation';
import {animate,createScope,createTimeline,stagger} from 'animejs';
import type {TradeHistory} from '../lib/wallet-history';
import type {TradePeriod} from '../lib/trade-period.mjs';
import ActivityCalendar from './ActivityCalendar';
import GekkoLoading from './GekkoLoading';
import ShareCard from './ShareCard';
import DownloadChapter from './DownloadChapter';
import PersonalityBadges from './PersonalityBadges';
import LegendReveal from './LegendReveal';
import ReceiptDownload from './ReceiptDownload';

const names:Record<TradePeriod,string> = {week:'Last 7 UTC days','30days':'Last 30 complete UTC days',month:'Month to date',year:'Year to date',oneyear:'Last year (UTC)'};
const colors = ['guava','acid','violet','paper','paper','acid','violet','guava','ink'];
const FINAL = colors.length-1;

function displayUsd(value:string|null|undefined) {
  if (value == null) return 'Unavailable';
  const number=Number(value);
  if (!Number.isFinite(number) || Math.abs(number)>Number.MAX_SAFE_INTEGER) return 'Unavailable';
  if (number!==0 && Math.abs(number)<0.01) return number<0 ? '>−$0.01' : '<$0.01';
  return `${number<0?'−':''}$${Math.abs(number).toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2})}`;
}

export default function WrappedView({address,period}:{address:string;period:TradePeriod}) {
  const router = useRouter();
  const [data,setData] = useState<TradeHistory|null>(null);
  const [error,setError] = useState('');
  const [chapter,setChapter] = useState(0);
  const [reducedMotion,setReducedMotion] = useState(false);
  const touchStart = useRef<number|null>(null);
  const ignoreClick = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const rankingRef = useRef<HTMLOListElement>(null);
  const walletUrl = `/wallet/${encodeURIComponent(address)}`;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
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
      if (event.key === 'ArrowRight') {event.preventDefault();go(1);}
      if (event.key === 'ArrowLeft') {event.preventDefault();go(-1);}
      if (event.key === 'Escape') router.push(walletUrl);
    };
    window.addEventListener('keydown',onKey);
    return () => window.removeEventListener('keydown',onKey);
  },[go,router,walletUrl]);

  useEffect(() => {
    const root = stageRef.current;
    if (!data || !root) return;
    if (rankingRef.current) rankingRef.current.scrollLeft = 0;
    if (reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
    const scope = createScope({root}).add(() => {
      const cards = root.querySelectorAll('.wrapped-ranking li');
      const title = root.querySelector('.wrapped-copy h1');
      const figure = root.querySelector('.wrapped-figure');
      const art = root.querySelectorAll('.wrapped-art span');
      const badge = root.querySelector('.recap-badge');
      const days = root.querySelectorAll('.calendar-day');
      const timeline = createTimeline({defaults:{ease:'outExpo'}});
      if (title) timeline.add(title,{translateY:[20,0],opacity:[0,1],duration:450},0);
      if (figure) timeline.add(figure,{translateY:[24,0],scale:[.94,1],opacity:[0,1],duration:600},120);
      if (badge) timeline.add(badge,{translateY:[20,0],rotate:[-4,0],opacity:[0,1],duration:700},180);
      if (days.length) timeline.add(days,{scale:[.7,1],opacity:[0,1],duration:350,delay:stagger(8,{grid:[7,Math.ceil(days.length/7)],from:'first'})},120);
      timeline.add(art,{rotate:[-30,0],scale:[.8,1],opacity:[0,1],duration:850,delay:stagger(75)},0);
      if (cards.length) {
        animate(cards,{
          translateY:[32,0],scale:[.94,1],
          opacity:[0,1],
          duration:600,
          delay:stagger(75),
          ease:'outExpo',
        });
      }
    });
    return () => scope.revert();
  },[data,chapter,reducedMotion]);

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
    <Link href={walletUrl}>Back to wallet ↗</Link>
  </main>;

  const partial = data.coverage.retrieval === 'partial';
  const range = `${new Date(data.requestedStart).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})} — ${new Date(data.requestedEnd).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}`;
  const slides:{
    label:string;title:string;figure:string;unit:string;body:string;calendar?:boolean; drift?:boolean; receipt?:boolean; legend?:boolean; gains?:boolean;
    items?:{id:string;count:number;kind:'token'|'venue';volumeUsd:string|null;pricedRecords:number;records:number}[];
  }[] = [
    {label:'THE HOOK',title:'Your wallet left a trail.',figure:data.transactions.toLocaleString(),unit:'observed trade signatures',body:'Signatures in CoinGecko indexed pool records; one signature may contain multiple pool legs. Some activity may be missing.'},
    {label:'TOP TOKENS',title:'The familiar faces.',figure:'',unit:'',body:'Ranked by distinct observed signatures. Routed trades can include intermediary tokens; wrapped SOL and USDC are excluded.',items:data.topTraded.map(item=>({id:item.mint,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'token'}))},
    {label:'TOKEN CATEGORIES',title:data.insights.unknown ? 'What we could classify.' : 'Your token mix.',figure:'',unit:'',body:`Distinct signatures touching currently classified mints. ${data.insights.unknown} of ${data.insights.eligible} observed mints remain unknown; a signature may appear in multiple categories.`,drift:true},
    {label:'POOL VENUES',title:'Pools in the mix.',figure:'',unit:'',body:'DEX pool venues found in indexed records. A pool venue is not necessarily the app or aggregator used.',items:data.topVenues.map(item=>({id:item.dex,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'venue'}))},
    {label:'THE CALENDAR',title:'Days with a little activity.',figure:data.activeDaysUtc.toLocaleString(),unit:'UTC days with observed pool trades',body:'',calendar:true},
    {label:'THE COINGECKO RECEIPT',title:'The year, itemized.',figure:'',unit:'',body:'Observed pool records, not a complete wallet history. Routed legs can include intermediary mints.',receipt:true},
    {label:'ACHIEVEMENTS',title:'Your legends.',figure:'',unit:'',body:'',legend:true},
    {label:'REALIZED PNL / THIS YEAR',title:'The highs and lows.',figure:'',unit:'',body:'Yearly realized PnL requires verified swaps, pre-year cost basis and transfers. Those inputs are not reconciled yet.',gains:true},
    {label:'YOUR EDITION',title:'Your story, in the making.',figure:'',unit:'',body:`CoinGecko trade records · ${range} · fetched ${new Date(data.asOf).toUTCString()}. Profit and loss is not available for this period.`},
  ];
  const slide = slides[chapter];

  return <main className={`wrapped-player wrapped-${colors[chapter]} wrapped-chapter-${chapter}${chapter === FINAL ? ' wrapped-final' : ''}`}>
    <div className="wrapped-top">
      <Link href={walletUrl} aria-label="Exit recap and return to wallet">← Exit</Link>
      <span>SOLPRINT / {names[period].toUpperCase()}</span>
      <span>YOU SET THE PACE</span>
    </div>
    <div className="wrapped-progress" aria-label={`Chapter ${chapter+1} of ${slides.length}`}>{slides.map((_,index)=><span key={index} className={index<=chapter ? 'filled' : ''}/>)}</div>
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
      {chapter !== FINAL && <div className={`story-signal signal-${chapter}`} aria-hidden="true">
        <div className="signal-orbit signal-orbit-a"/><div className="signal-orbit signal-orbit-b"/>
        <div className="signal-core">{chapter === 1 && data.topTraded[0] ? <TokenAvatar imageUrl={data.tokenMetadata[data.topTraded[0].mint]?.imageUrl} label={data.tokenMetadata[data.topTraded[0].mint]?.symbol || '?'} size={150}/> : <svg className="signal-glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">{chapter === 3 ? <><circle cx="50" cy="50" r="33"/><path d="M50 29v22l16 10"/></> : chapter === 4 ? <><rect x="22" y="22" width="56" height="56" rx="8"/><path d="m35 50 10 10 20-22"/></> : <><path d="M18 70 39 49 53 63 81 30"/><path d="M62 30h19v19"/></>}</svg>}</div>
        {Array.from({length:8},(_,index)=><i className={`signal-dot signal-dot-${index}`} key={index}/>)}
      </div>}
      <div className="wrapped-copy" aria-live="polite">
        {chapter !== FINAL && !slide.legend && <><span className="wrapped-label">{slide.label}</span><h1>{slide.title}</h1></>}
         {slide.figure && <div className="wrapped-figure">{slide.figure}<small>{slide.unit}</small></div>}
         {slide.items && <ol className="wrapped-ranking" ref={rankingRef} aria-label="Swipe or scroll to view ranked cards" tabIndex={0}
           onClick={event=>event.stopPropagation()}
           onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
           {slide.items.length ? slide.items.map((item,index)=>{
           const meta = item.kind === 'token' ? data.tokenMetadata[item.id] : null;
           return <li key={item.id}>
             <span className="card-confetti" aria-hidden="true"><i/><i/><i/><i/><i/></span>
             <span className="rank-index">{String(index+1).padStart(2,'0')}<span className="rank-type"> / {index === 0 && item.kind === 'token' ? 'MOST SEEN' : item.kind === 'venue' ? 'DEX POOL' : 'TOKEN'}</span></span>
             <TokenAvatar imageUrl={meta?.imageUrl} label={meta?.symbol || item.id} size={58} />
             <span className="rank-name">{meta?.coinId && meta.listing === 'verified'
               ? <a href={`https://www.coingecko.com/en/coins/${meta.coinId}`} target="_blank" rel="noreferrer">{meta.name || meta.symbol || item.id.slice(0,8)} ↗</a>
               : item.kind === 'venue' ? item.id.replaceAll('_',' ') : meta?.name || `${item.id.slice(0,8)}…`}
               {item.kind === 'token' && <small>{meta?.category === 'meme' ? 'Meme · CoinGecko' : meta?.category === 'rwa' ? 'RWA · CoinGecko' : `${item.id.slice(0,8)}…${item.id.slice(-4)}`}</small>}
             </span>
             <strong>{item.count}<small>observed trade transactions</small></strong>
           </li>;
         }) : <li>No classified meme mints or venue records are available for this view.</li>}</ol>}
          {slide.drift && <div className="recap-insight drift-grid">{(['meme','rwa'] as const).map(kind=><article key={kind}><span>{kind==='meme'?'MEMECOINS':'RWA'}</span><strong>{data.insights.categories[kind] ? data.insights.categories[kind].toLocaleString() : '—'}</strong><small>{data.insights.categories[kind] ? 'observed signatures · current classification' : 'No classified mints found in checked records'}</small></article>)}</div>}
          {slide.gains && <div className="recap-insight pnl-extremes yearly-extremes"><div><span>TOP GAIN THIS YEAR</span><strong>Not available</strong></div><div><span>TOP LOSS THIS YEAR</span><strong>Not available</strong></div></div>}
          {slide.receipt && <div className="recap-insight story-receipt"><div><span>OBSERVED / UTC</span><strong>{range}</strong></div><dl><div><dt>Trade signatures</dt><dd>{data.transactions.toLocaleString()}</dd></div><div><dt>Active days</dt><dd>{data.activeDaysUtc.toLocaleString()}</dd></div><div><dt>Non-quote mints</dt><dd>{data.insights.eligible.toLocaleString()}</dd></div><div><dt>Most-seen token</dt><dd>{data.topTraded[0] ? data.tokenMetadata[data.topTraded[0].mint]?.name || data.topTraded[0].mint.slice(0,8)+'…' : 'Unavailable'}</dd></div><div><dt>Top pool venue</dt><dd>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</dd></div></dl><small>COINGECKO · {partial?'PARTIAL RETRIEVAL':'INDEXING COVERAGE UNKNOWN'} · AS OF {new Date(data.asOf).toUTCString()}</small></div>}
          {slide.receipt && <ReceiptDownload data={data}/>}
          {slide.calendar && <ActivityCalendar start={data.requestedStart} end={data.requestedEnd} activity={data.dailyActivity} onInteract={()=>{}}/>}
        {slide.legend && <LegendReveal data={data} address={address} />}
        {chapter !== FINAL && !slide.legend && slide.body && <p>{slide.body}</p>}
        {slide.calendar && data.busiestHourUtc && <p className="busiest-hour">Most active observed hour: <strong>{String(data.busiestHourUtc.hour).padStart(2,'0')}:00–{String((data.busiestHourUtc.hour+1)%24).padStart(2,'0')}:00 UTC</strong> · {data.busiestHourUtc.transactions.toLocaleString()} distinct trade transactions. Partial data may change this result.</p>}
        {chapter === FINAL && <div className="story-evidence" onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
          <section className="recap-overview"><span>YOUR YEAR / OBSERVED</span><h1>Your year, at a glance.</h1><div className="overview-grid"><div><strong>{data.transactions.toLocaleString()}</strong><small>trade signatures</small></div><div><strong>{data.activeDaysUtc.toLocaleString()}</strong><small>active UTC days</small></div><div><strong>{data.insights.eligible.toLocaleString()}</strong><small>non-quote mints</small></div><div><strong>{data.legends.badges.filter(b=>b.status==='earned').length}</strong><small>achievements earned</small></div></div><p>Most-seen token: <b>{data.topTraded[0] ? data.tokenMetadata[data.topTraded[0].mint]?.name || `${data.topTraded[0].mint.slice(0,8)}…` : 'Unavailable'}</b> · Top DEX pool venue: <b>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</b></p><small>{range} · {partial?'Partial retrieval':'Provider indexing coverage unknown'} · CoinGecko</small></section>
          <section className="pnl-summary"><span>REALIZED PNL / SELECTED PERIOD</span><h2>Period PnL unavailable.</h2><p>{range}. Pre-period cost basis and transfers have not been reconciled, so a reliable period result cannot be calculated yet.</p><details><summary>View separate all-time CoinGecko estimates</summary><p>All-time provider estimates, separate from this recap period.</p>{data.pnl && <div className="pnl-extremes">{(['profit','loss'] as const).map(kind=>{const item=data.pnl?.extremes[kind];return <div key={kind}><span>{kind==='profit'?'Largest realized gain':'Largest realized loss'} · returned rows</span><strong>{item ? displayUsd(item.realized) : 'Unavailable'}</strong><small>{item ? item.name || `${item.mint.slice(0,8)}…` : 'No matching value in returned rows'}</small></div>})}</div>}{data.pnl && data.topTraded.some(t=>data.pnl?.tokens[t.mint]) ? <ul>{data.topTraded.filter(t=>data.pnl?.tokens[t.mint]).map(t=><li key={t.mint}><strong>{data.tokenMetadata[t.mint]?.name || data.tokenMetadata[t.mint]?.symbol || `${t.mint.slice(0,8)}…`}</strong><span>Realized {displayUsd(data.pnl?.tokens[t.mint]?.realized)}</span></li>)}</ul> : <p>All-time PnL is unavailable for the featured tokens in the returned provider page.</p>}<small>As of {data.pnl ? new Date(data.pnl.asOf).toUTCString() : 'unavailable'} · {data.pnl ? `${data.pnl.returned} of ${data.pnl.totalTokens} provider rows checked` : 'Provider response unavailable'} · Extremes compare token-level results in the returned page; missing pages may contain larger gains or losses. Cost basis and transfer coverage unverified. Selected-period PnL unavailable.</small></details></section>
          <ShareCard data={data} />
          <details><summary>Explore unmeasured concepts</summary><PersonalityBadges /></details>
          <details className="evidence-details"><summary>Data &amp; transaction evidence <span aria-hidden="true">+</span></summary>
          <p>CoinGecko trade records · {range} · fetched {new Date(data.asOf).toUTCString()}. {partial ? 'Retrieval is partial.' : 'Provider coverage is unknown.'} PnL for this reporting period is unavailable; separately displayed all-time token estimates have unverified cost-basis and transfer coverage.</p>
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
      <span>{range} · {partial ? 'PARTIAL RETRIEVAL' : 'PROVIDER COVERAGE UNKNOWN'} · COINGECKO · {chapter+1} / {slides.length}</span>
      <div>{!slide.legend && !slide.receipt && <DownloadChapter chapter={chapter} range={range} partial={partial} slide={{...slide,figure:slide.gains?'Unavailable':slide.figure,unit:slide.gains?'Top gain and top loss this year':slide.unit,items:slide.drift?[{name:'Memecoins',count:data.insights.categories.meme},{name:'RWA',count:data.insights.categories.rwa}]:slide.items?.map(item=>({name:item.kind === 'venue' ? item.id.replaceAll('_',' ') : data.tokenMetadata[item.id]?.name || data.tokenMetadata[item.id]?.symbol || `${item.id.slice(0,8)}…`,count:item.count}))}} />}<button type="button" onClick={()=>setChapter(FINAL)} disabled={chapter===FINAL}>Skip to summary</button><button type="button" onClick={()=>go(-1)} disabled={chapter===0} aria-label="Previous chapter">←</button><button type="button" onClick={()=>go(1)} disabled={chapter===FINAL} aria-label="Next chapter">→</button></div>
    </div>
  </main>;
}
