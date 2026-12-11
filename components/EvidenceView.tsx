'use client';
import {useState} from 'react';
import {formatDisplayAmount} from '../lib/amount.mjs';

type Evidence={start:string;end:string;asOf:string;fee:{lamports:string;sample:number;verified:number;paid:number;failed:number;unavailable:number;missingTime:number;pages:number;capped:boolean;issue:string|null};nft:{status:string;reason:string;regular:number;compressed:number;pages:number}};
function sol(lamports:string) {return `${formatDisplayAmount(lamports,9)} SOL`;}
export default function EvidenceView({address}:{address:string}) {
 const [data,setData]=useState<Evidence|null>(null);const [state,setState]=useState('');
 async function load(){setState('Loading transaction and ownership evidence…');try{const r=await fetch(`/api/wallet/${encodeURIComponent(address)}/evidence`);if(!r.ok)throw new Error();setData(await r.json());setState('');}catch{setState('Evidence unavailable. Please try again.');}}
 return <section className="history-section"><div className="eyebrow">SOLANA / EVIDENCE</div><h2>Fees &amp; current NFTs.</h2><p>Check up to one year of address-referencing transactions and a current ownership snapshot.</p><button type="button" onClick={load}>Load evidence</button>{state && <p role="status">{state}</p>}{data && <div className="history-results">
 <p><strong>Observed network fees: {data.fee.issue && data.fee.verified===0 ? 'Unavailable' : sol(data.fee.lamports)}</strong><br/>Solana RPC · {data.start} to {data.end} · as of {data.asOf}</p>
 <p>{data.fee.paid} fee-payer transactions ({data.fee.failed} failed) among {data.fee.verified} verified of {data.fee.sample} sampled signatures. {data.fee.unavailable} transaction details and {data.fee.missingTime} timestamps unavailable. {data.fee.capped?'Signature scan reached its five-page budget.':''} {data.fee.issue} Provider retention and indexing completeness are unknown; this is an observed minimum. Network fees exclude tips, rent and transfers. Historical USD estimate unavailable.</p>
 <p><strong>Current NFTs: {data.nft.status==='unavailable'?'Unavailable':`${data.nft.regular} regular, ${data.nft.compressed} compressed`}</strong><br/>Helius DAS · snapshot as of {data.asOf} · {data.nft.pages} pages · {data.nft.status}. {data.nft.reason} This is current ownership, not purchase history.</p>
 <p>One-year PnL: unavailable. Transfer-aware cost basis and pre-period positions have not been established. CoinGecko token PnL elsewhere is an all-time provider estimate.</p>
 </div>}</section>;
}
