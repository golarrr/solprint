'use client';
import {tokenLabel} from '../lib/token-label';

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
import PersonalityBadges from './PersonalityBadges';
import LegendReveal from './LegendReveal';
import ReceiptDownload from './ReceiptDownload';
import RecapAtmosphere from './RecapAtmosphere';
import WalletSnapshot from './WalletSnapshot';
import {readLastRecap,saveLastRecap} from '../lib/last-recap';
import type {WalletOverview} from '../lib/live-wallet';

const names:Record<TradePeriod,string> = {week:'Last 7 UTC days','30days':'Last 30 complete UTC days',month:'Month to date',year:'Year to date',oneyear:'Last year (UTC)'};
const colors = ['guava','acid','violet','paper','paper','acid','violet','ink'];
const FINAL = colors.length-1;

export default function WrappedView({address,period,replay=false}:{address:string;period:TradePeriod;replay?:boolean}) {
  const router = useRouter();
  const [data,setData] = useState<TradeHistory|null>(null);
  const [error,setError] = useState('');
  const [wallet,setWallet] = useState<WalletOverview|null>(null);
  const [storageIssue,setStorageIssue] = useState(false);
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
    const root=stageRef.current;if(!data || !root)return;
    if(rankingRef.current)rankingRef.current.scrollLeft=0;
    if(reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden)return;
    const context=gsap.context(()=>{
      const timeline=gsap.timeline({defaults:{ease:'power3.out'}});
      const label=root.querySelector('.wrapped-label');const title=root.querySelector('.wrapped-copy h1');
      const figure=root.querySelector('.wrapped-figure');const scene=root.querySelector('.scene-group');
      const particles=root.querySelectorAll('.scene-particle');
      if(label)timeline.from(label,{x:-30,opacity:0,duration:.55},0);
      if(title)timeline.from(title,{y:54,opacity:0,rotation:-1.2,duration:.8,ease:'power4.out'},.08);
      if(figure)timeline.from(figure,{y:42,opacity:0,scale:.92,transformOrigin:'left center',duration:.85,ease:'back.out(1.4)'},.28);
      if(scene)timeline.from(scene,{y:55,opacity:0,rotation:chapter%2?9:-9,scale:.83,transformOrigin:'50% 50%',duration:1.15,ease:'back.out(1.25)'},.12);
      const halo=root.querySelector('.scene-halo');const glints=root.querySelectorAll('.scene-glints path');
      if(halo)timeline.from(halo,{scale:.72,rotation:-25,opacity:0,transformOrigin:'50% 50%',duration:1.5,ease:'power3.out'},.05);
      if(glints.length)timeline.from(glints,{scale:0,rotation:-45,opacity:0,transformOrigin:'50% 50%',duration:.85,stagger:.16,ease:'back.out(1.6)'},.55);
      if(particles.length)timeline.from(particles,{scale:0,opacity:0,transformOrigin:'50% 50%',duration:.65,stagger:{each:.025,from:'random'}},.32);
      // Each illustration has its own visual grammar; all values remain decorative.
      const find = (selector:string) => root.querySelectorAll(selector);
      const trace=find('.scene-trace');
      if(trace.length)timeline.fromTo(trace,{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:1.5,ease:'power2.inOut'},.22);
      const deal=find('.scene-deal');
      if(deal.length)timeline.from(deal,{x:index=>index===0?-120:120,y:80,rotation:index=>index===0?-25:25,opacity:0,duration:1,stagger:.14,ease:'back.out(1.5)'},.15);
      const slices=find('.scene-slice');
      if(slices.length)timeline.from(slices,{scale:.35,rotation:-80,opacity:0,transformOrigin:'50% 50%',duration:1.1,stagger:.16,ease:'back.out(1.5)'},.25);
      const nodes=find('.scene-node');
      if(nodes.length)timeline.from(nodes,{scale:0,opacity:0,transformOrigin:'50% 50%',duration:.7,stagger:.14,ease:'back.out(2)'},.3);
      const squares=find('.scene-square');
      if(squares.length)timeline.from(squares,{scale:0,opacity:0,transformOrigin:'50% 50%',duration:.5,stagger:{each:.035,from:'random'},ease:'back.out(2)'},.3);
      const stamp=find('.scene-stamp, .scene-medal');
      if(stamp.length)timeline.from(stamp,{scale:2,rotation:-25,opacity:0,transformOrigin:'50% 50%',duration:.65,stagger:.04,ease:'back.out(2)'},.6);
      const cards=root.querySelectorAll('.wrapped-ranking li, .drift-grid article');
      if(cards.length)timeline.from(cards,{y:90,rotation:index=>index%2?5:-5,opacity:0,scale:.9,duration:.8,stagger:.13,ease:'back.out(1.3)'},.32);
      const days=root.querySelectorAll('.calendar-day');
      if(days.length)timeline.from(days,{scale:.3,opacity:0,duration:.38,stagger:{each:.0015,from:'start'},ease:'back.out(1.5)'},.3);
      const receipt=root.querySelector('.story-receipt');
      if(receipt)timeline.from(receipt,{y:-100,rotation:-7,scaleY:.6,opacity:0,transformOrigin:'top center',duration:1.05,ease:'elastic.out(1,.65)'},.25);
      const badges=root.querySelectorAll('.legend-tile');
      if(badges.length)timeline.from(badges,{y:90,rotationY:80,opacity:0,scale:.7,duration:.8,stagger:.1,ease:'back.out(1.5)'},.18);
      const panels=root.querySelectorAll('.recap-overview, .wallet-snapshot, .share-card');
      if(panels.length)timeline.from(panels,{y:40,opacity:0,duration:.75,stagger:.14},.1);
      const onVisibility=()=>{if(document.hidden)timeline.pause();else timeline.resume();};
      document.addEventListener('visibilitychange',onVisibility);
      return ()=>document.removeEventListener('visibilitychange',onVisibility);
    },root);
    return ()=>context.revert();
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
    {label:'FAVORITE DEX VENUES',title:'Your DEX circuit.',figure:'',unit:'',body:'DEX pool venues found in indexed records. A pool venue is not necessarily the app or aggregator used.',items:data.topVenues.map(item=>({id:item.dex,count:item.transactions,volumeUsd:item.volumeUsd,pricedRecords:item.pricedRecords,records:item.records,kind:'venue'}))},
    {label:'THE CALENDAR',title:'Days with a little activity.',figure:data.activeDaysUtc.toLocaleString(),unit:'UTC days with observed pool trades',body:'',calendar:true},
    {label:'THE COINGECKO RECEIPT',title:'The year, itemized.',figure:'',unit:'',body:'Observed pool records, not a complete wallet history. Routed legs can include intermediary mints.',receipt:true},
    {label:'ACHIEVEMENTS',title:'Your legends.',figure:'',unit:'',body:'',legend:true},
    {label:'YOUR EDITION',title:'Your story, in the making.',figure:'',unit:'',body:`CoinGecko trade records · ${range} · fetched ${new Date(data.asOf).toUTCString()}. Profit and loss is not available for this period.`},
  ];
  const slide = slides[chapter];

  return <main className={`wrapped-player wrapped-${colors[chapter]} wrapped-chapter-${chapter}${chapter === FINAL ? ' wrapped-final' : ''}`}>
    <div className="wrapped-top">
      <Link href={walletUrl} aria-label="Exit recap and return to wallet">← Exit</Link>
      <span>SOLPRINT / {replay ? 'SAVED RECAP' : names[period].toUpperCase()}</span>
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
      {chapter !== FINAL && <RecapAtmosphere chapter={chapter}/>}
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
               ? <a href={`https://www.coingecko.com/en/coins/${meta.coinId}`} target="_blank" rel="noreferrer">{meta.symbol || `${item.id.slice(0,8)}…`} ↗</a>
               : item.kind === 'venue' ? item.id.replaceAll('_',' ') : meta?.symbol || `${item.id.slice(0,8)}…`}
               {item.kind === 'token' && <small>{meta?.category === 'meme' ? 'Meme · CoinGecko' : meta?.category === 'rwa' ? 'RWA · CoinGecko' : `${item.id.slice(0,8)}…${item.id.slice(-4)}`}</small>}
             </span>
             <strong>{item.count}<small>observed trade transactions</small></strong>
           </li>;
         }) : <li>No classified meme mints or venue records are available for this view.</li>}</ol>}
          {slide.drift && <div className="recap-insight drift-grid">{(['meme','rwa'] as const).map(kind=><article key={kind}><span>{kind==='meme'?'MEMECOINS':'RWA'}</span><strong>{data.insights.categories[kind] ? data.insights.categories[kind].toLocaleString() : '—'}</strong><small>{data.insights.categories[kind] ? 'observed signatures · current classification' : 'No classified mints found in checked records'}</small></article>)}</div>}
          {slide.gains && <div className="recap-insight pnl-extremes yearly-extremes"><div><span>TOP GAIN THIS YEAR</span><strong>Not available</strong></div><div><span>TOP LOSS THIS YEAR</span><strong>Not available</strong></div></div>}
          {slide.receipt && <div className="recap-insight story-receipt"><div><span>OBSERVED / UTC</span><strong>{range}</strong></div><dl><div><dt>Trade signatures</dt><dd>{data.transactions.toLocaleString()}</dd></div><div><dt>Active days</dt><dd>{data.activeDaysUtc.toLocaleString()}</dd></div><div><dt>Non-quote mints</dt><dd>{data.insights.eligible.toLocaleString()}</dd></div><div><dt>Most-seen token</dt><dd>{data.topTraded[0] ? tokenLabel(data.tokenMetadata[data.topTraded[0].mint]?.name,data.tokenMetadata[data.topTraded[0].mint]?.symbol,data.topTraded[0].mint) : 'Unavailable'}</dd></div><div><dt>Top pool venue</dt><dd>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</dd></div></dl><small>COINGECKO · {partial?'PARTIAL RETRIEVAL':'INDEXING COVERAGE UNKNOWN'} · AS OF {new Date(data.asOf).toUTCString()}</small></div>}
          {slide.receipt && <ReceiptDownload data={data}/>}
          {slide.calendar && <ActivityCalendar start={data.requestedStart} end={data.requestedEnd} activity={data.dailyActivity} onInteract={()=>{}}/>}
        {slide.legend && <LegendReveal data={data} address={address} />}
        {chapter !== FINAL && !slide.legend && slide.body && <p>{slide.body}</p>}
        {slide.calendar && data.busiestHourUtc && <p className="busiest-hour">Most active observed hour: <strong>{String(data.busiestHourUtc.hour).padStart(2,'0')}:00–{String((data.busiestHourUtc.hour+1)%24).padStart(2,'0')}:00 UTC</strong> · {data.busiestHourUtc.transactions.toLocaleString()} distinct trade transactions. Partial data may change this result.</p>}
        {chapter === FINAL && <div className="story-evidence" onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
          <section className="recap-overview"><span>YOUR YEAR / OBSERVED</span><h1>Your year, at a glance.</h1><div className="overview-grid"><div><strong>{data.transactions.toLocaleString()}</strong><small>trade signatures</small></div><div><strong>{data.activeDaysUtc.toLocaleString()}</strong><small>active UTC days</small></div><div><strong>{data.insights.eligible.toLocaleString()}</strong><small>non-quote mints</small></div><div><strong>{data.legends.badges.filter(b=>b.status==='earned').length}</strong><small>achievements earned</small></div></div><p>Most-seen token: <b>{data.topTraded[0] ? data.tokenMetadata[data.topTraded[0].mint]?.symbol || `${data.topTraded[0].mint.slice(0,8)}…` : 'Unavailable'}</b> · Top DEX pool venue: <b>{data.topVenues[0]?.dex.replaceAll('_',' ') || 'Unavailable'}</b></p><small>{range} · {partial?'Partial retrieval':'Provider indexing coverage unknown'} · CoinGecko</small></section>
          <WalletSnapshot wallet={wallet} address={address} saved={replay}/>
          {storageIssue && <p role="status">This recap could not be saved on this device.</p>}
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
      <div>{!slide.legend && !slide.receipt && <DownloadChapter chapter={chapter} range={range} partial={partial} slide={{...slide,figure:slide.gains?'Unavailable':slide.figure,unit:slide.gains?'Top gain and top loss this year':slide.unit,items:slide.drift?[{name:'Memecoins',count:data.insights.categories.meme},{name:'RWA',count:data.insights.categories.rwa}]:slide.items?.map(item=>({name:item.kind === 'venue' ? item.id.replaceAll('_',' ') : tokenLabel(data.tokenMetadata[item.id]?.name,data.tokenMetadata[item.id]?.symbol,item.id),count:item.count}))}} />}<button type="button" onClick={()=>setChapter(FINAL)} disabled={chapter===FINAL}>Skip to summary</button><button type="button" onClick={()=>go(-1)} disabled={chapter===0} aria-label="Previous chapter">←</button><button type="button" onClick={()=>go(1)} disabled={chapter===FINAL} aria-label="Next chapter">→</button></div>
    </div>
  </main>;
}
