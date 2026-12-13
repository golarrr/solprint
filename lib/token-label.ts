export function tokenLabel(name: string | null | undefined, symbol: string | null | undefined, mint: string): string {
  const cleanName = name?.trim();
  const cleanSymbol = symbol?.trim();
  if (cleanName && (cleanName.length <= 18 || !cleanSymbol)) return cleanName;
  return cleanSymbol || `${mint.slice(0, 8)}…`;
}
