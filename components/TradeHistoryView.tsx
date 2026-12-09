'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import type {TradeHistory} from '../lib/wallet-history';
import type {TradePeriod} from '../lib/trade-period.mjs';

const labels:Record<TradePeriod,string> = {week:'Last 7 UTC days',month:'Month to date',year:'Year to date'};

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
    <h2 id="trade-history-heading">Choose a reporting period.</h2>
    <p>Request a dated view of indexed trades. Year-to-date scans multiple 29-day windows and may take longer. This is not full wallet transaction history or PnL.</p>
    <div className="history-controls" aria-label="Reporting period">
      {(Object.keys(labels) as TradePeriod[]).map(option => <button key={option} type="button" className={period===option ? 'selected' : ''} aria-pressed={period===option} onClick={()=>select(option)}>{labels[option]}</button>)}
    </div>
    {loading && <p className="wallet-notice" role="status">Requesting CoinGecko trade pages for {labels[period!].toLowerCase()}…</p>}
    {error && <p className="wallet-notice" role="alert">{error}</p>}
    {data && !loading && <div className="history-results">
      <p>{data.records.toLocaleString()} indexed trade records returned for {labels[data.period].toLowerCase()}.</p>
      <p className="wallet-notice" role="status">{data.coverage.retrieval === 'partial'
        ? `Partial retrieval: ${data.coverage.windowsCapped} windows reached the page cap and ${data.coverage.windowsFailed} failed. Counts are observed minimums.`
        : 'All requested pages were fetched; complete provider indexing and wallet activity coverage remain unknown.'}</p>
      <Link className="history-recap-link" href={`/wrapped/${encodeURIComponent(address)}?period=${data.period}`}>Open your recap ↗</Link>
    </div>}
  </section>;
}
