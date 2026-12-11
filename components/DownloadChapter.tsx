'use client';

import {useState} from 'react';

type ChapterExport = {title:string;figure:string;unit:string;body:string;label:string;items?:{name:string;count:number}[]};

export default function DownloadChapter({slide,range,partial,chapter}:{slide:ChapterExport;range:string;partial:boolean;chapter:number}) {
  const [error,setError] = useState('');
  const [working,setWorking] = useState(false);
  async function download() {
    setError('');setWorking(true);
    try {
      const canvas = document.createElement('canvas');canvas.width=1080;canvas.height=1920;
      const ctx = canvas.getContext('2d');if (!ctx) throw new Error('Image export is unavailable.');
      ctx.fillStyle='#09090b';ctx.fillRect(0,0,1080,1920);
      ctx.fillStyle='#14f195';ctx.fillRect(65,65,950,10);
      ctx.fillStyle='#a1a1aa';ctx.font='bold 26px sans-serif';ctx.fillText(slide.label.toUpperCase(),65,150,950);
      function wrap(text:string,x:number,y:number,width:number,lineHeight:number,maxLines:number) {
        const words=text.split(/\s+/);let line='';let lines=0;
        for (const word of words) {
          const next=line ? `${line} ${word}` : word;
          if (ctx!.measureText(next).width>width && line) {ctx!.fillText(line,x,y);y+=lineHeight;lines++;line=word;if (lines>=maxLines) return y;}
          else line=next;
        }
        if (line && lines<maxLines) {ctx!.fillText(line,x,y);y+=lineHeight;}
        return y;
      }
      ctx.fillStyle='#fafafa';ctx.font='900 88px sans-serif';let y=wrap(slide.title.toUpperCase(),65,275,950,100,4)+40;
      if (slide.figure) {ctx.fillStyle='#14f195';ctx.font='900 130px sans-serif';ctx.fillText(slide.figure,65,y+100,950);y+=155;ctx.fillStyle='#fafafa';ctx.font='bold 30px sans-serif';y=wrap(slide.unit,65,y,950,40,2)+35;}
      if (slide.items?.length) {
        slide.items.slice(0,3).forEach((item,index)=>{
          ctx.fillStyle=index===0?'#14f195':'#24242b';ctx.fillRect(65,y,950,145);
          ctx.fillStyle=index===0?'#09090b':'#fafafa';ctx.font='bold 42px sans-serif';ctx.fillText(`${index+1}. ${item.name}`,90,y+57,850);
          ctx.font='26px sans-serif';ctx.fillText(`${item.count.toLocaleString()} observed trade signatures`,90,y+105,850);y+=165;
        });
      }
      ctx.fillStyle='#c8c8ce';ctx.font='30px sans-serif';wrap(slide.body,65,y+65,950,42,6);
      ctx.fillStyle='#a1a1aa';ctx.font='24px sans-serif';ctx.fillText(range,65,1635,950);ctx.fillText(partial?'Partial retrieval · observed records only':'Observed records · provider coverage unknown',65,1680,950);ctx.fillText('On-chain data by CoinGecko',65,1725);
      const logo = new window.Image();logo.src='/brand/lockup-reverse.svg';await new Promise<void>((resolve,reject)=>{logo.onload=()=>resolve();logo.onerror=()=>reject(new Error('Could not load the SOLPRINT logo.'));});
      ctx.drawImage(logo,65,1770,300,60);
      const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if (!blob) throw new Error('Image export failed.');
      const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`solprint-chapter-${chapter+1}.png`;link.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
    } catch (cause) {setError(cause instanceof Error ? cause.message : 'Image export failed.');}
    finally {setWorking(false);}
  }
  return <div className="chapter-download"><button type="button" disabled={working} onClick={download}>{working?'Making image…':'Download slide ↓'}</button>{error && <span role="alert">{error}</span>}</div>;
}
