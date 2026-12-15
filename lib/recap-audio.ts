'use client';

type AudioState = 'idle'|'playing'|'muted'|'blocked'|'paused';
let audio:HTMLAudioElement|null=null;
let state:AudioState='idle';
let fade=0;
let wantsPlayback=false;
let starting:Promise<void>|null=null;
const listeners=new Set<(state:AudioState)=>void>();
function publish(next:AudioState) {state=next;for(const listener of listeners) listener(next);}
function player() {
 if (!audio) {audio=new Audio('/audio/ornave-soft%20dusk.webm');audio.loop=true;audio.preload='auto';audio.volume=0;audio.addEventListener('error',()=>publish('blocked'));}
 return audio;
}
function fadeIn(track:HTMLAudioElement) {
 cancelAnimationFrame(fade);track.volume=0;const start=performance.now();
 const step=(now:number)=>{if(track.paused || track.muted)return;const progress=Math.min((now-start)/1800,1);track.volume=0.35*progress;if(progress<1)fade=requestAnimationFrame(step);};
 fade=requestAnimationFrame(step);
}
export function subscribeRecapAudio(listener:(value:AudioState)=>void) {listeners.add(listener);listener(state);return ()=>{listeners.delete(listener);};}
export async function startRecapAudio() {
 if(starting)return starting;
 const track=player();wantsPlayback=true;track.muted=false;
 starting=(async()=>{try {await track.play();if(!wantsPlayback){track.pause();return;}fadeIn(track);publish('playing');} catch {if(wantsPlayback)publish('blocked');} finally {starting=null;}})();
 return starting;
}
export function startRecapAudioIfIdle() {if(state==='idle' && !starting)void startRecapAudio();}
export async function toggleRecapAudio() {
 const track=player();
 if(!track.paused && !track.muted){track.muted=true;cancelAnimationFrame(fade);publish('muted');return;}
 wantsPlayback=true;track.muted=false;
 try {await track.play();fadeIn(track);publish('playing');} catch {publish('blocked');}
}
export function pauseRecapAudioForBackground() {if(audio && !audio.paused){audio.pause();cancelAnimationFrame(fade);publish(audio.muted?'muted':'paused');}}
export async function resumeRecapAudioFromBackground() {
 if(!audio || !wantsPlayback || audio.muted)return;
 try {await audio.play();fadeIn(audio);publish('playing');}catch{publish('blocked');}
}
export function stopRecapAudio() {wantsPlayback=false;cancelAnimationFrame(fade);if(audio){audio.pause();audio.currentTime=0;audio.volume=0;}publish('idle');}
