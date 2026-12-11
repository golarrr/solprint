export type RealizedPnlRow={mint:string;name:string|null;realized:string|null};
export function pnlExtremes(rows:RealizedPnlRow[]):{loss:RealizedPnlRow|null;profit:RealizedPnlRow|null};
