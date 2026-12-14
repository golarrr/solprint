'use client';
import {tokenLabel} from '../lib/token-label';

import {useEffect,useRef,useState} from 'react';
import type {TradeHistory} from '../lib/wallet-history';
import './Collectible.css';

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
  const design='summary';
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
      const [logo,...images]=await Promise.all([loadImage('/brand/lockup-ink.svg'),...tokens.map(token=>{
        const url=data.tokenMetadata[token.mint]?.imageUrl;return url ? loadImage(url,true) : Promise.resolve(null);
      })]);
      if (cancelled) return;
      canvas.width=1080;canvas.height=format==='story'?1920:1080;
      const h=canvas.height;
      // Static editorial composition is independent of the current animation frame.
      await document.fonts.load('800 68px Syne').catch(()=>[]);
      await document.fonts.ready;
      if (cancelled) return;
      const story=format==='story';
      ctx.fillStyle='#f0eddf';ctx.fillRect(0,0,1080,h);
      ctx.fillStyle='#161715';if(logo)ctx.drawImage(logo,56,37,230,46);else {ctx.font='800 36px Syne, sans-serif';ctx.fillText('SOLPRINT',56,78);}
      ctx.textAlign='right';ctx.font='500 19px monospace';ctx.fillText('THE WALLET EDITION',1024,75);ctx.textAlign='left';
      ctx.fillRect(56,106,968,2);ctx.font='500 20px monospace';ctx.fillText(`${data.requestedStart.slice(0,10)} — ${data.requestedEnd.slice(0,10)}`,56,146);
      const bandTop=story?240:185,bandHeight=story?680:375;
      ctx.fillStyle='#dfff00';ctx.fillRect(0,bandTop,1080,bandHeight);
      ctx.save();ctx.beginPath();ctx.rect(740,bandTop,340,bandHeight);ctx.clip();ctx.translate(story?910:900,bandTop+bandHeight*.53);ctx.strokeStyle='#161715';ctx.lineWidth=story?4:3;
      for(let i=0;i<48;i++){const a=i*Math.PI/24;ctx.beginPath();const inner=story?77:48,outer=story?310:210;ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a+.36)*outer,Math.sin(a+.36)*outer);ctx.stroke();}ctx.restore();
      ctx.fillStyle='#161715';ctx.font='800 68px Syne, sans-serif';ctx.fillText('LEFT A',56,bandTop+83);ctx.fillText('MARK.',56,bandTop+153);
      const fit=(text:string,size:number,width:number)=>{while(size>16){ctx.font=`800 ${size}px Syne, sans-serif`;if(ctx.measureText(text).width<=width)break;size-=2;}};
      if(showStats){const count=data.transactions.toLocaleString('en-US');fit(count,story?240:175,660);ctx.fillText(count,48,bandTop+bandHeight-85);ctx.font='600 21px monospace';ctx.fillText('OBSERVED TRADE TRANSACTIONS',56,bandTop+bandHeight-25);}
      else{ctx.font='800 95px Syne, sans-serif';ctx.fillText('YOUR STORY.',56,bandTop+bandHeight-45,950);}
      const statsY=bandTop+bandHeight+55;
      if(showStats){ctx.fillStyle='#161715';fit(data.activeDaysUtc.toLocaleString('en-US'),65,350);ctx.fillText(data.activeDaysUtc.toLocaleString('en-US'),56,statsY+25);ctx.font='500 19px monospace';ctx.fillText('TRADE-ACTIVE DAYS',56,statsY+58);
        ctx.textAlign='right';ctx.font='800 65px Syne, sans-serif';ctx.fillText(data.insights.eligible.toLocaleString('en-US'),1024,statsY+25,350);ctx.font='500 19px monospace';ctx.fillText('TOKENS OBSERVED',1024,statsY+58);ctx.textAlign='left';
        const listTop=statsY+(story?190:100),row=story?151:82;ctx.font='500 18px monospace';ctx.fillText('ON REPEAT',56,listTop-19);
        tokens.forEach((token,i)=>{const y=listTop+i*row,meta=data.tokenMetadata[token.mint];ctx.fillStyle='#161715';ctx.fillRect(56,y,968,1);ctx.font='500 18px monospace';ctx.fillText(`0${i+1}`,56,y+row*.58);
          const r=story?33:23,cx=story?150:142,cy=y+row/2;ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();ctx.fillStyle=['#9945ff','#14f195','#ff6348'][i];ctx.fillRect(cx-r,cy-r,r*2,r*2);if(images[i])ctx.drawImage(images[i]!,cx-r,cy-r,r*2,r*2);else{ctx.fillStyle='#161715';ctx.textAlign='center';ctx.font='700 20px sans-serif';ctx.fillText((meta?.symbol||'?').slice(0,2),cx,cy+7);}ctx.restore();
          ctx.fillStyle='#161715';let label=tokenLabel(meta?.name,meta?.symbol,token.mint);ctx.font='800 34px Syne, sans-serif';if(ctx.measureText(label).width>570&&meta?.symbol)label=meta.symbol;fit(label,story?45:32,570);ctx.fillText(label,story?210:190,cy+12);ctx.textAlign='right';ctx.font='600 26px monospace';ctx.fillText(token.transactions.toLocaleString('en-US'),1024,cy+9,190);ctx.textAlign='left';
        });
        if(!tokens.length){ctx.font='500 25px sans-serif';ctx.fillText('A quiet chapter. No token records returned.',56,listTop+45,950);}
      }else{ctx.font='800 75px Syne, sans-serif';ctx.fillText('EVERY WALLET',56,statsY+80);ctx.fillText('HAS A STORY.',56,statsY+165);}
      ctx.fillStyle='#161715';ctx.fillRect(56,h-89,968,2);ctx.font='500 18px monospace';ctx.fillText('On-chain data by CoinGecko',56,h-53);ctx.textAlign='right';ctx.fillText(data.coverage.retrieval==='partial'?'Partial records':'Some trades may be missing',1024,h-53);ctx.textAlign='left';
      setReady(true);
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

  return <section className="share-card print-studio" aria-labelledby="share-title">
    <div className="share-content"><span className="share-kicker">THE FINAL PRINT</span><h1 id="share-title">Made a mark.<br /><span>Keep it.</span></h1>
      <p>Your story, distilled into a print. Observed trades, unforgettable tokens.</p>
      <div className="share-options"><label>Image format <select value={format} onChange={event=>setFormat(event.target.value as Format)}><option value="square">Square · 1080 × 1080</option><option value="story">Story · 1080 × 1920</option></select></label>
        <label className="share-toggle"><input type="checkbox" checked={showStats} onChange={event=>setShowStats(event.target.checked)} /> Include tokens and activity</label></div>
      {error && <p role="alert">{error}</p>}
      <div className="share-actions"><button type="button" onClick={download} disabled={!ready}>{ready?'Download your print':'Preparing your print…'} <span aria-hidden="true">↓</span></button><a href={`https://twitter.com/intent/tweet?${new URLSearchParams({text:'Every wallet has a story. Explore your on-chain recap with SOLPRINT.'})}`} target="_blank" rel="noreferrer">Post on X ↗</a></div>
      <p className="share-privacy">Address and amounts stay hidden. Attach your downloaded image to your post.</p>
    </div>
    <div className="share-artwork"><span className="share-preview-label">YOUR PRINT <span>PREVIEW</span></span><canvas ref={canvasRef} className="share-preview" aria-label={`${design} preview, ${format} format${showStats?', with observed activity':' without tokens or activity'}`} /></div>
  </section>;
}
