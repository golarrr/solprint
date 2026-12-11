'use client';

import {useEffect,useState} from 'react';

const messages = ['Asking Gekko…', 'Checking with Gekko…', 'Gekko is on the case…', 'Gekko is gathering the details…'];

export default function GekkoLoading({detail,className = ''}:{detail:string;className?:string}) {
  const [message,setMessage] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(()=>setMessage(current=>(current+1)%messages.length),3500);
    return ()=>window.clearInterval(timer);
  },[]);
  return <div className={`gekko-loading ${className}`} role="status">
    <span className="gekko-loading-mark" aria-hidden="true">✳</span>
    <div><strong aria-hidden="true">{messages[message]}</strong><span className="sr-only">Loading.</span><p>{detail}</p></div>
  </div>;
}
