'use client';

import {useState} from 'react';

export default function ActivityCalendar({start,end,activity,onInteract}:{
  start:string;end:string;activity:{date:string;transactions:number}[];onInteract:()=>void;
}) {
  const [selected,setSelected] = useState<string|null>(null);
  const counts = new Map(activity.map(day=>[day.date,day.transactions]));
  const first = new Date(start.slice(0,10)+'T00:00:00Z');
  const last = new Date(end.slice(0,10)+'T00:00:00Z');
  const days:string[] = [];
  for (let time=first.getTime();time<=last.getTime() && days.length<366;time+=86400000)
    days.push(new Date(time).toISOString().slice(0,10));
  const peak = Math.max(1,...activity.map(day=>day.transactions));
  const busiest = [...activity].sort((a,b)=>b.transactions-a.transactions || a.date.localeCompare(b.date))[0];
  const detail = selected ? `${selected}: ${counts.get(selected) ?? 0} distinct transaction signatures in returned trade records` : 'Select a date for its observed count.';

  return <div className="activity-calendar" onClick={event=>event.stopPropagation()} onPointerDown={onInteract}
    onTouchStart={event=>event.stopPropagation()} onTouchEnd={event=>event.stopPropagation()}>
    <p className="calendar-caption">Observed trade dates · UTC · scroll sideways to explore →</p>
    <div className="calendar-scroll" role="group" aria-label="Observed trading activity by UTC date" tabIndex={0}>
      <div className="calendar-grid">
        {Array.from({length:first.getUTCDay()},(_,index)=><span key={`pad-${index}`} aria-hidden="true"/>)}
        {days.map(date=>{
          const count = counts.get(date) ?? 0;
          const level = count === 0 ? 0 : Math.min(4,Math.max(1,Math.ceil(4*count/peak)));
          return <button key={date} type="button" className={`calendar-day level-${level}`}
            aria-label={`${date}: ${count} observed transaction signatures`}
            aria-pressed={selected===date}
            title={`${date} · ${count} observed signatures`}
            onClick={()=>setSelected(date)}><span className="calendar-dot"/></button>;
        })}
      </div>
    </div>
    <p className="calendar-detail" role="status">{detail}</p>{busiest && <p className="calendar-peak">Peak observed day <strong>{busiest.date}</strong> · {busiest.transactions.toLocaleString()} signatures</p>}
    <p className="calendar-note">Blank dates mean no indexed trades found; activity may be missing.</p>
  </div>;
}
