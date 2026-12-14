'use client';
import {useEffect,useState} from 'react';
import {subscribeRecapAudio,toggleRecapAudio,pauseRecapAudioForBackground,resumeRecapAudioFromBackground,stopRecapAudio} from '../lib/recap-audio';
import './RecapAudio.css';

let stopTimer:ReturnType<typeof setTimeout>|undefined;

export default function RecapAudio() {
 const [state,setState]=useState('idle');
 useEffect(()=>{
  if(stopTimer) clearTimeout(stopTimer);
  const unsubscribe=subscribeRecapAudio(setState);
  const visibility=()=>{if(document.hidden)pauseRecapAudioForBackground();else void resumeRecapAudioFromBackground();};
  document.addEventListener('visibilitychange',visibility);
  return ()=>{document.removeEventListener('visibilitychange',visibility);unsubscribe();stopTimer=setTimeout(stopRecapAudio,0);};
 },[]);
 const playing=state==='playing';
 const label=playing?'Mute music':state==='muted'?'Unmute music':'Play music';
 return <aside data-playback-control className={`recap-audio ${playing?'is-playing':'is-still'}`} aria-label="Recap soundtrack">
  <div className="recap-audio-inner">
   <div className="recap-audio-side recap-audio-artist"><span>ARTIST</span><strong>Ornave</strong></div>
   <button type="button" data-playback-control className="recap-audio-button" onClick={()=>void toggleRecapAudio()} aria-label={`${label}: Soft Dusk by Ornave`} title={label}>
    <span className="recap-record"><span className="recap-record-cover"/><span className="recap-record-hole"/></span>
    <span className="recap-audio-toggle" aria-hidden="true">{playing ? <svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6m0-6-4 6"/></svg> : <svg viewBox="0 0 24 24"><path d="m9 5 10 7-10 7z"/></svg>}</span>
   </button>
   <div className="recap-audio-side recap-audio-track"><span>NOW PLAYING</span><strong>Soft Dusk</strong></div>
  </div>
  <span className="recap-audio-sr" role="status">{state==='blocked'?'Music could not start automatically. Press play to try again.':state==='muted'?'Music muted.':state==='playing'?'Music playing.':''}</span>
 </aside>;
}
