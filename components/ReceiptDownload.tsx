'use client';
import {tokenLabel} from '../lib/token-label';
import {useState} from 'react';
import type {TradeHistory} from '../lib/wallet-history';
export default function ReceiptDownload({data}:{data:TradeHistory}) {
 const [error,setError]=useState('');
 async function download(){setError('');try{
  const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');if(!x)throw new Error();
  x.fillStyle='#e6ff00';x.fillRect(0,0,1080,1920);x.fillStyle='#fafafa';x.fillRect(60,70,960,1780);x.fillStyle='#18181b';x.font='bold 35px monospace';x.fillText('SOLPRINT / COINGECKO RECEIPT',110,160,860);x.font='bold 26px monospace';x.fillText(`${data.requestedStart.slice(0,10)} — ${data.requestedEnd.slice(0,10)} UTC`,110,220);
  const rows=[['OBSERVED SIGNATURES',String(data.transactions)],['ACTIVE DAYS / UTC',String(data.activeDaysUtc)],['NON-QUOTE MINTS',String(data.insights.eligible)],['MOST-SEEN TOKEN',data.topTraded[0] ? tokenLabel(data.tokenMetadata[data.topTraded[0].mint]?.name,data.tokenMetadata[data.topTraded[0].mint]?.symbol,data.topTraded[0].mint) : 'Unavailable'],['TOP POOL VENUE',data.topVenues[0]?.dex ?? 'Unavailable']];
  rows.forEach(([label,value],index)=>{const y=360+index*190;x.fillStyle='#18181b';x.font='bold 26px monospace';x.fillText(label,110,y,860);x.font='bold 52px sans-serif';x.fillText(value,110,y+70,860);x.fillRect(110,y+100,860,2);});
  x.font='24px monospace';x.fillText(data.coverage.retrieval==='partial'?'Partial retrieval':'Provider indexing coverage unknown',110,1490,860);x.fillText(`As of ${data.asOf}`,110,1535,860);x.fillText('Observed pool records · On-chain data by CoinGecko',110,1580,860);x.fillText('SOLPRINT · Address and amounts omitted',110,1625,860);
  const blob=await new Promise<Blob|null>(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw new Error();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='solprint-receipt.png';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch{setError('Receipt export unavailable.');}}
 return <div className="recap-insight"><button type="button" className="receipt-download" onClick={download}>Download receipt ↓</button>{error && <span role="alert">{error}</span>}</div>;
}
