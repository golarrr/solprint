'use client';

import {useState} from 'react';
import Image from 'next/image';

export default function TokenAvatar({imageUrl, label, size = 40}:{imageUrl:string|null|undefined;label:string;size?:number}) {
  const [failedUrl,setFailedUrl] = useState<string|null>(null);
  return imageUrl && imageUrl !== failedUrl
    ? <Image className="token-avatar" unoptimized src={imageUrl} alt="" width={size} height={size} onError={()=>setFailedUrl(imageUrl)} />
    : <span className="token-avatar token-avatar-fallback" aria-hidden="true" style={{width:size,height:size}}>{label.slice(0,2).toUpperCase()}</span>;
}
