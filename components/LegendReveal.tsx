'use client';
import {useState} from 'react';
import type {TradeHistory} from '../lib/wallet-history';
import {legendExportFields} from '../lib/legend-export.mjs';

export default function LegendReveal({data,address}:{data:TradeHistory;address:string}) {
 const [includeAddress,setIncludeAddress]=useState(false);const [error,setError]=useState('');
 const [selected,setSelected]=useState(data.legends.primary ?? data.legends.badges[0]?.id ?? '');
 const active=data.legends.badges.find(b=>b.id===selected) ?? null;
 const primary=active?.status==='earned' ? active : null;
 const earned=data.legends.badges.filter(b=>b.status==='earned');
 async function download() {
  setError('');try {
   const f=legendExportFields({legend:primary,start:data.requestedStart,end:data.requestedEnd,asOf:data.asOf,partial:data.legends.partial,address,includeAddress});
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;const c=canvas.getContext('2d');if(!c)throw new Error('Canvas unavailable');
   c.fillStyle='#151020';c.fillRect(0,0,1080,1920);c.strokeStyle='#14f195';c.lineWidth=5;c.strokeRect(48,48,984,1824);
   c.fillStyle='#14f195';c.font='bold 28px monospace';c.fillText('SOLPRINT / WALLET LEGENDS',90,140);
   c.save();c.translate(540,620);c.rotate(Math.PI/4);c.fillStyle='#e6ff00';c.fillRect(-230,-230,460,460);c.strokeStyle='#9945ff';c.lineWidth=14;c.strokeRect(-195,-195,390,390);c.restore();
   c.textAlign='center';c.fillStyle='#151020';c.font='900 180px sans-serif';c.fillText(primary ? '✦' : '◎',540,690);
   c.fillStyle='#fafafa';c.font='900 75px sans-serif';c.fillText(f.title.toUpperCase(),540,1040,900);c.font='32px sans-serif';c.fillText(f.copy,540,1110,900);
   c.fillStyle='#ccc7d3';c.font='25px monospace';c.fillText(`${f.start.slice(0,10)} — ${f.end.slice(0,10)} UTC`,540,1450,900);c.fillText(`As of ${f.asOf}`,540,1495);c.fillText(f.coverage,540,1540,900);c.fillText('Observed pool records · On-chain data by CoinGecko',540,1585,950);if(f.address)c.fillText(f.address,540,1650,900);
   c.fillStyle='#14f195';c.font='bold 45px sans-serif';c.fillText('SOLPRINT',540,1790);
   const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('Image unavailable');const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='solprint-wallet-legend.png';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),60000);
  } catch {setError('Could not create the image.');}
 }
 return <section className="legend-reveal legend-collection" onClick={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()} aria-label="Wallet Legends reveal">
  <div className="legend-collection-heading"><div><span className="legend-kicker">WALLET LEGENDS / V2</span><h2>Your legends.</h2><p className="legend-quip">{earned.length ? `${earned.length} unlocked from observed activity.` : 'Your wallet didn’t pick a lane. It built a map.'}</p></div><span className="legend-counter">{earned.length} / {data.legends.badges.length}</span></div>
  <div className="legend-grid" aria-label="Select a badge for details">{data.legends.badges.map((badge)=><button type="button" className={`legend-tile ${badge.status==='earned'?'is-earned':'is-locked'} ${selected===badge.id?'is-selected':''}`} key={badge.id} aria-pressed={selected===badge.id} onClick={()=>setSelected(badge.id)}>
   <span className={`legend-tile-art art-${badge.id}`} aria-hidden="true"><svg viewBox="0 0 120 120">{badge.id==='meme-curator'?<><rect x="18" y="18" width="84" height="84" rx="13" fill="#e6ff00" stroke="#09090b" strokeWidth="5"/><path d="M33 88V52l27-22 27 22v36M28 88h64M44 72h10m12 0h10" fill="none" stroke="#09090b" strokeWidth="6"/></>:badge.id==='night-shift'?<><circle cx="60" cy="60" r="46" fill="#9945ff" stroke="#09090b" strokeWidth="5"/><path d="M72 27a33 33 0 1 0 21 52A31 31 0 0 1 72 27Z" fill="#e6ff00" stroke="#09090b" strokeWidth="4"/><path d="m83 35 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#14f195"/></>:badge.id==='pool-hopper'?<><circle cx="60" cy="60" r="44" fill="#14f195" stroke="#09090b" strokeWidth="5"/><path d="M23 60c18-30 56-30 74 0M23 60c18 30 56 30 74 0" fill="none" stroke="#09090b" strokeWidth="5"/><circle cx="60" cy="60" r="12" fill="#9945ff" stroke="#09090b" strokeWidth="4"/><circle cx="25" cy="60" r="5" fill="#e6ff00"/><circle cx="95" cy="60" r="5" fill="#e6ff00"/></>:<><path d="M60 11 101 35v50L60 109 19 85V35Z" fill="#9945ff" stroke="#09090b" strokeWidth="5"/><path d="M60 30v60M32 45l56 30M88 45 32 75" fill="none" stroke="#e6ff00" strokeWidth="6"/><circle cx="60" cy="60" r="10" fill="#14f195" stroke="#09090b" strokeWidth="4"/></>}</svg></span>
   <span className="legend-tile-name">{badge.name}</span><span className="legend-tile-status">{badge.status==='earned'?'UNLOCKED':badge.status==='not-qualified'?'NOT QUALIFIED':'NOT ENOUGH DATA'}</span>
  </button>)}</div>
  {active && <div className="legend-selected"><span>{active.status==='earned'?active.copy:active.status==='not-qualified'?'Not unlocked in these records.':'Not enough evidence yet.'}</span><details><summary>See evidence</summary><p>{active.why} {active.rule} {active.limitations}</p>{active.signatures.map(s=><a key={s} href={`https://solscan.io/tx/${s}`} target="_blank" rel="noreferrer">Transaction {s.slice(0,8)}… ↗ </a>)}</details></div>}
  <p className="legend-meta">{data.requestedStart.slice(0,10)} — {data.requestedEnd.slice(0,10)} UTC · as of {new Date(data.asOf).toUTCString()} · {data.legends.partial?'partial retrieval':'provider coverage unknown'} · CoinGecko</p>
  <div className="legend-footer"><label><input type="checkbox" checked={includeAddress} onChange={e=>setIncludeAddress(e.target.checked)}/> Include address in image</label><div className="legend-actions"><button type="button" onClick={download} disabled={!primary}>Download selected badge ↓</button><a href={`https://twitter.com/intent/tweet?${new URLSearchParams({text:'Every wallet has a story. Explore your on-chain recap with SOLPRINT.'})}`} target="_blank" rel="noreferrer">Post on X ↗</a></div></div><p className="legend-meta">Amounts omitted · Attach the image to your post yourself</p>{error && <p role="alert">{error}</p>}
 </section>;
}
