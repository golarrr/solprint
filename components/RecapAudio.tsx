'use client';
import {useEffect,useState} from 'react';
import {subscribeRecapAudio,toggleRecapAudio,pauseRecapAudioForBackground,resumeRecapAudioFromBackground,stopRecapAudio,startRecapAudioIfIdle} from '../lib/recap-audio';
import './RecapAudio.css';

let stopTimer:ReturnType<typeof setTimeout>|undefined;

export default function RecapAudio({autoStart=false}:{autoStart?:boolean}) {
 const [state,setState]=useState('idle');
 useEffect(()=>{
  if(stopTimer) clearTimeout(stopTimer);
  const unsubscribe=subscribeRecapAudio(setState);
  if(autoStart)startRecapAudioIfIdle();
  const visibility=()=>{if(document.hidden)pauseRecapAudioForBackground();else void resumeRecapAudioFromBackground();};
  document.addEventListener('visibilitychange',visibility);
  return ()=>{document.removeEventListener('visibilitychange',visibility);unsubscribe();stopTimer=setTimeout(stopRecapAudio,0);};
 },[autoStart]);
 const playing=state==='playing';
 const label=playing?'Mute music':state==='muted'?'Unmute music':'Play music';
 return <div className="recap-audio" data-playback-control>
  <button type="button" data-playback-control className="recap-audio-button" onClick={()=>void toggleRecapAudio()} aria-label={`${label}: Soft Dusk by Ornave`} aria-pressed={playing} title={label}>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4Z"/>{playing ? <path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/> : <path d="m16 10 4 4m0-4-4 4"/>}</svg>
   <span>Music {playing?'on':'off'}</span>
  </button>
  <span className="recap-audio-sr" role="status">{state==='blocked'?'Music could not start. Press the music button to try again.':state==='muted'?'Music muted.':state==='playing'?'Music playing.':''}</span>
 </div>;
}
