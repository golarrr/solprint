import type {Legend} from './wallet-legends.mjs';
export function legendExportFields(input:{legend:Legend|null;start:string;end:string;asOf:string;partial:boolean;address:string;includeAddress?:boolean}):{title:string;copy:string;start:string;end:string;asOf:string;coverage:string;address:string|null};
