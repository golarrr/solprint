import type {TradeHistory} from './wallet-history';
import type {WalletOverview} from './live-wallet';
import {isSolanaAddress} from './address.mjs';
const KEY='solprint:last-recap:v1';
export type SavedRecap={version:1;address:string;savedAt:string;history:TradeHistory;wallet:WalletOverview|null};
export function readLastRecap():SavedRecap|null {try {const raw=localStorage.getItem(KEY);if(!raw || raw.length>2000000)return null;const value=JSON.parse(raw);if(value?.version!==1 || !isSolanaAddress(value.address) || typeof value.savedAt!=='string' || !value.history || value.history.period!=='oneyear' || !value.history.coverage || !value.history.insights || !['wallet-legends-v4','wallet-legends-v5'].includes(value.history.legends?.version) || !Array.isArray(value.history.topTraded) || !Array.isArray(value.history.dailyActivity))return null;return value as SavedRecap;}catch{return null;}}
export function saveLastRecap(address:string,history:TradeHistory,wallet:WalletOverview|null) {try {const value:SavedRecap={version:1,address,savedAt:new Date().toISOString(),history,wallet};localStorage.setItem(KEY,JSON.stringify(value));return true;}catch{return false;}}
export function clearLastRecap(){try{localStorage.removeItem(KEY);}catch{}}
