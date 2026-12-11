'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import type {TradeHistory} from '../lib/wallet-history';
import type {TradePeriod} from '../lib/trade-period.mjs';
import GekkoLoading from './GekkoLoading';

const labels:Record<TradePeriod,string> = {'30days':'Last 30 complete UTC days',week:'Last 7 UTC days',month:'Month to date',year:'Year to date',oneyear:'Last year (UTC)'};

export default function TradeHistoryView({address}:{address:string}) {
  const [period,setPeriod] = useState<TradePeriod|null>(null);
  const [data,setData] = useState<TradeHistory|null>(null);
  const [error,setError] = useState('');
  const [loading,setLoading] = useState(false);

  useEffect(() => {
    if (!period) return;
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/wallet/${encodeURIComponent(address)}/history?period=${period}`,{signal:controller.signal})
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Trade history unavailable.');
        setData(body);
      })
      .catch(cause => {if (cause.name !== 'AbortError') setError(cause.message);})
      .finally(() => {if (!controller.signal.aborted) setLoading(false);});
    return () => controller.abort();
  },[address,period]);

  function select(next:TradePeriod) {
    if (next === period) return;
    setData(null);
    setError('');
    setPeriod(next);
  }

  return <section className="history-section" aria-labelledby="trade-history-heading">
    <div className="eyebrow">COINGECKO PRO / OBSERVED DEX TRADE RECORDS</div>
    <h2 id="trade-history-heading">Your year, in the record.</h2>
    <p>Explore the last year of indexed trades. The scan uses multiple 29-day windows and may take longer; coverage is not guaranteed.</p>
    <div className="history-controls" aria-label="Reporting period">
      <button type="button" className={period==='oneyear' ? 'selected' : ''} aria-pressed={period==='oneyear'} onClick={()=>select('oneyear')}>Load one-year recap</button>
    </div>
    {loading && <GekkoLoading className="wallet-notice" detail={`Requesting CoinGecko trade records for ${labels[period!].toLowerCase()}.`} />}
    {error && <p className="wallet-notice" role="alert">{error}</p>}
    {data && !loading && <div className="history-results">
      <p>{data.records.toLocaleString()} indexed trade records returned for {labels[data.period].toLowerCase()}.</p>
      <p className="wallet-notice" role="status">{data.coverage.retrieval === 'partial'
        ? `Partial retrieval: ${data.coverage.windowsCapped} windows reached the page cap and ${data.coverage.windowsFailed} failed. Counts are observed minimums.`
        : 'All requested pages were fetched; complete provider indexing and wallet activity coverage remain unknown.'}</p>
      <p>Observed meme-token trade activity: {data.memeActivity.classified} distinct classified mints among {data.memeActivity.checked} checked of {data.memeActivity.eligible} observed non-quote mints; {data.memeActivity.unknown} checked mints remain unknown. CoinGecko current categories, as of {data.asOf}. Pool legs do not prove wallet purchases; economic swap count unavailable.</p>
      <p>Observed record dates: {data.observedStart ?? 'none'} to {data.observedEnd ?? 'none'}. {data.coverage.requests} requests. {data.windowIssues.map(w=>`${w.status}: ${w.from} to ${w.to}`).join('; ')}</p>
      <Link className="history-recap-link" href={`/wrapped/${encodeURIComponent(address)}?period=${data.period}`}>Open your recap ↗</Link>
    </div>}
  </section>;
}
