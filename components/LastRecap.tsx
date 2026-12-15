'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {readLastRecap,type SavedRecap} from '../lib/last-recap';
import {startRecapAudio} from '../lib/recap-audio';
export default function LastRecap() {
 const [saved,setSaved]=useState<SavedRecap|null>(null);
 useEffect(()=>{setSaved(readLastRecap());},[]);
 if(!saved)return null;
 return <div className="last-recap"><Link onClick={()=>void startRecapAudio()} href={`/wrapped/${encodeURIComponent(saved.address)}?saved=1`}>Last recap ↗</Link></div>;
}
