'use client';
import {tokenLabel} from '../lib/token-label';

import {useEffect,useRef,useState} from 'react';
import type {TradeHistory} from '../lib/wallet-history';

type Format = 'square'|'story';

function loadImage(url:string,crossOrigin = false):Promise<HTMLImageElement|null> {
  return new Promise(resolve=>{
    const image = new window.Image();
    if (crossOrigin) image.crossOrigin='anonymous';
    const timer=window.setTimeout(()=>resolve(null),4000);
    image.onload=()=>{window.clearTimeout(timer);resolve(image);};
    image.onerror=()=>{window.clearTimeout(timer);resolve(null);};
    image.src=url;
  });
}

export default function ShareCard({data}:{data:TradeHistory}) {
  const [format,setFormat] = useState<Format>('square');
  const [design,setDesign] = useState<'badge'|'activity'|'summary'>('summary');
  const [showStats,setShowStats] = useState(true);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(()=>{
    let cancelled=false;
    setReady(false);setError('');
    async function render() {
      const canvas=canvasRef.current;if (!canvas) return;
      const ctx=canvas.getContext('2d');if (!ctx) {setError('Image creation is unavailable in this browser.');return;}
      const tokens=showStats ? data.topTraded.slice(0,3) : [];
      const [logo,...images]=await Promise.all([loadImage('/brand/lockup-reverse.svg'),...tokens.map(token=>{
        const url=data.tokenMetadata[token.mint]?.imageUrl;return url ? loadImage(url,true) : Promise.resolve(null);
      })]);
      if (cancelled) return;
      if (!logo) {setError('Could not load the SOLPRINT logo for export.');return;}
      canvas.width=1080;canvas.height=format==='story'?1920:1080;
      const h=canvas.height, margin=64;
      if (design !== 'summary') {
        const top=data.topTraded[0],meta=top ? data.tokenMetadata[top.mint] : null;
        const activity=design==='activity';
        const center=540, badgeY=format==='story'?680:340, radius=format==='story'?260:155;
        ctx.fillStyle='#0b0b10';ctx.fillRect(0,0,1080,h);
        const field=ctx.createLinearGradient(0,0,1080,h);field.addColorStop(0,'#26153f');field.addColorStop(.5,'#101019');field.addColorStop(1,'#123b31');ctx.fillStyle=field;ctx.fillRect(0,0,1080,h);
        ctx.strokeStyle='#14f195';ctx.lineWidth=3;ctx.strokeRect(40,40,1000,h-80);
        ctx.fillStyle='#c7c3d2';ctx.font='bold 23px monospace';ctx.textAlign='center';ctx.fillText(activity?'SOLPRINT / OBSERVED ACTIVITY BADGE':'SOLPRINT / OBSERVED TOKEN BADGE',center,115);
        ctx.strokeStyle='#b7fa7966';ctx.lineWidth=2;ctx.beginPath();ctx.arc(center,badgeY,radius+34,0,Math.PI*2);ctx.stroke();
        ctx.strokeStyle='#ffffff40';ctx.setLineDash([7,10]);ctx.beginPath();ctx.arc(center,badgeY,radius+58,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#e6ff00';ctx.beginPath();ctx.arc(center,badgeY,radius,0,Math.PI*2);ctx.fill();
        if (!activity && showStats && top && images[0]) {ctx.save();ctx.beginPath();ctx.arc(center,badgeY,radius-18,0,Math.PI*2);ctx.clip();ctx.drawImage(images[0],center-radius+18,badgeY-radius+18,(radius-18)*2,(radius-18)*2);ctx.restore();}
        else {ctx.fillStyle='#101019';ctx.font=`900 ${radius*.55}px sans-serif`;ctx.fillText(showStats && activity ? data.activeDaysUtc.toLocaleString('en-US') : showStats && top ? (meta?.symbol || '?').slice(0,3).toUpperCase() : 'S',center,badgeY+radius*.19,radius*1.7);}
        ctx.fillStyle='#14f195';ctx.font='bold 25px monospace';ctx.fillText(showStats ? activity ? 'OBSERVED ACTIVITY' : top ? 'MOST SEEN TOKEN' : 'YOUR ON-CHAIN RECAP' : 'YOUR ON-CHAIN RECAP',center,badgeY+radius+95);
        ctx.fillStyle='#fafafa';ctx.font='900 65px sans-serif';ctx.fillText(showStats && activity ? 'ACTIVE DAYS' : showStats && top ? (tokenLabel(meta?.name,meta?.symbol,top.mint)).toUpperCase() : 'YOUR STORY',center,badgeY+radius+165,900);
        ctx.fillStyle='#d0cdd7';ctx.font='30px sans-serif';ctx.fillText(showStats && activity ? 'Days with observed pool trades · UTC' : showStats && top ? `${top.transactions.toLocaleString('en-US')} observed trade transactions` : showStats ? 'No token records returned' : 'Stats and token names hidden',center,badgeY+radius+215,900);
        ctx.font='22px sans-serif';ctx.fillText(showStats && activity ? 'Missing records may change this count' : showStats && top ? 'May include intermediary tokens in multi-hop trades' : 'Read-only Solana recap',center,badgeY+radius+255,900);
        const date=(value:string)=>new Date(value).toISOString().slice(0,10);
        ctx.font='22px monospace';ctx.fillText(`${date(data.requestedStart)} — ${date(data.requestedEnd)} UTC`,center,h-200);
        ctx.font='20px sans-serif';ctx.fillText(data.coverage.retrieval==='partial'?'Partial retrieval · observed records only':'Observed records · provider coverage unknown',center,h-165,920);
        ctx.fillText('On-chain data by CoinGecko',center,h-130);ctx.textAlign='left';ctx.drawImage(logo,415,h-95,250,50);setReady(true);return;
      }
      ctx.fillStyle='#0b0b10';ctx.fillRect(0,0,1080,h);
      const glow=ctx.createRadialGradient(920,100,20,850,220,700);glow.addColorStop(0,'#6335a3');glow.addColorStop(1,'#0b0b10');ctx.fillStyle=glow;ctx.fillRect(0,0,1080,650);
      ctx.fillStyle='#14f195';ctx.fillRect(margin,55,952,6);
      ctx.fillStyle='#c1b9ce';ctx.font='bold 22px monospace';ctx.fillText('SOLANA / THE OBSERVED EDITION',margin,110);
      ctx.fillStyle='#fafafa';ctx.font='900 76px sans-serif';ctx.fillText('YOUR WALLET.',margin,215);ctx.fillText('YOUR STORY.',margin,300);
      const date=(value:string)=>new Date(value).toISOString().slice(0,10);
      ctx.fillStyle='#bbb8c4';ctx.font='22px monospace';ctx.fillText(`${date(data.requestedStart)} — ${date(data.requestedEnd)} UTC`,margin,350);
      const top=format==='story'?470:405;
      if (showStats) {
        ctx.fillStyle='#14f195';ctx.font='900 68px sans-serif';ctx.fillText(data.transactions.toLocaleString('en-US'),margin,top+45);
        ctx.fillStyle='#fafafa';ctx.font='bold 20px sans-serif';ctx.fillText('OBSERVED TRADE TRANSACTIONS',margin,top+77);
        ctx.fillStyle='#e6ff00';ctx.font='900 68px sans-serif';ctx.fillText(data.activeDaysUtc.toLocaleString('en-US'),625,top+45);
        ctx.fillStyle='#fafafa';ctx.font='bold 20px sans-serif';ctx.fillText('ACTIVE DAYS (UTC)',625,top+77);
        const listTop=top+145, rowHeight=format==='story'?190:125;
        ctx.fillStyle='#bbb8c4';ctx.font='bold 20px monospace';ctx.fillText('MOST SEEN TOKENS / BY TRANSACTIONS',margin,listTop-20);
        if (!tokens.length) {ctx.fillStyle='#fafafa';ctx.font='28px sans-serif';ctx.fillText('No token records returned for this period.',margin,listTop+45,950);}
        tokens.forEach((token,index)=>{
          const y=listTop+index*rowHeight, meta=data.tokenMetadata[token.mint];
          ctx.fillStyle=index===0?'#d9ff68':'#22212b';ctx.beginPath();ctx.roundRect(margin,y,952,rowHeight-12,18);ctx.fill();
          const ink=index===0?'#101019':'#fafafa';
          ctx.fillStyle=ink;ctx.font='900 30px sans-serif';ctx.fillText(String(index+1).padStart(2,'0'),85,y+rowHeight/2+7);
          const cx=155,cy=y+(rowHeight-12)/2,r=34;ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
          if (images[index]) ctx.drawImage(images[index]!,cx-r,cy-r,r*2,r*2);
          else {ctx.fillStyle=index===0?'#101019':'#14f195';ctx.fillRect(cx-r,cy-r,r*2,r*2);ctx.fillStyle=index===0?'#d9ff68':'#101019';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText((meta?.symbol || '?').slice(0,2).toUpperCase(),cx,cy+7);ctx.textAlign='left';}
          ctx.restore();ctx.fillStyle=ink;ctx.font='bold 33px sans-serif';ctx.fillText(tokenLabel(meta?.name,meta?.symbol,token.mint),210,y+rowHeight/2-3,470);
          ctx.font='22px sans-serif';ctx.fillText(`${token.transactions.toLocaleString('en-US')} observed transactions`,210,y+rowHeight/2+29,600);
        });
      } else {ctx.fillStyle='#fafafa';ctx.font='bold 36px sans-serif';ctx.fillText('YOUR ON-CHAIN RECAP',margin,top+65);ctx.fillStyle='#bbb8c4';ctx.font='25px sans-serif';ctx.fillText('Stats and token names hidden.',margin,top+110);}
      ctx.fillStyle='#aaa6b4';ctx.font='20px sans-serif';ctx.fillText(data.coverage.retrieval==='partial'?'Partial retrieval · observed records only':'Observed records · provider coverage unknown',margin,h-150,950);
      ctx.fillText('On-chain data by CoinGecko · Not a complete wallet history',margin,h-120,950);
      ctx.drawImage(logo,margin,h-90,250,50);setReady(true);
    }
    void render().catch(()=>{if (!cancelled) setError('Could not create the image. Please try again.');});
    return ()=>{cancelled=true;};
  },[data,format,showStats,design]);

  function download() {
    const canvas=canvasRef.current;if (!canvas || !ready) return;
    try {canvas.toBlob(blob=>{
      if (!blob) {setError('Image export failed. Please try again.');return;}
      const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`solprint-${design}-${format}.png`;link.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
    },'image/png');} catch {setError('Image export failed. Please try again.');}
  }

  return <section className="share-card" aria-labelledby="share-title">
    <div className="share-content"><span className="share-kicker">YOUR RECAP IS READY</span><h1 id="share-title">Your story.<br /><span>Take it with you.</span></h1>
      <p>{design === 'badge' ? 'Your most-seen token comes from returned trade records. Multi-hop routes can include intermediary tokens.' : design === 'activity' ? 'Your active days count dates with returned pool trades, using UTC.' : 'A snapshot of your observed tokens and activity.'} Missing records may change the result.</p>
      <div className="share-options"><label>Card style <select value={design} onChange={event=>setDesign(event.target.value as 'badge'|'activity'|'summary')}><option value="badge">Most-seen token badge</option><option value="activity">Active days badge</option><option value="summary">Activity summary</option></select></label><label>Image format <select value={format} onChange={event=>setFormat(event.target.value as Format)}><option value="square">Square · 1080 × 1080</option><option value="story">Story · 1080 × 1920</option></select></label>
        <label className="share-toggle"><input type="checkbox" checked={showStats} onChange={event=>setShowStats(event.target.checked)} /> Include tokens and activity</label></div>
      {error && <p role="alert">{error}</p>}
      <div className="share-actions"><button type="button" onClick={download} disabled={!ready}>Download image <span aria-hidden="true">↓</span></button><a href={`https://twitter.com/intent/tweet?${new URLSearchParams({text:'Every wallet has a story. Explore your on-chain recap with SOLPRINT.'})}`} target="_blank" rel="noreferrer">Post on X ↗</a></div>
      <p className="share-privacy">Your address and amounts are hidden. Activity can still be identifying. Attach the image to your post yourself.</p>
    </div>
    <div className="share-artwork"><span className="share-preview-label">YOUR {design === 'summary' ? 'SHARE CARD' : 'BADGE'} <span>PREVIEW</span></span><canvas ref={canvasRef} className="share-preview" aria-label={`${design} preview, ${format} format${showStats?', with observed activity':' without tokens or activity'}`} /></div>
  </section>;
}
