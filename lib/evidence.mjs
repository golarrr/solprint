// Provider-neutral evidence helpers. Unknown or malformed evidence is never counted.
export function feeFromTransaction(tx, address) {
  const keys = tx?.transaction?.message?.accountKeys;
  const first = Array.isArray(keys) ? keys[0] : null;
  const payer = typeof first === 'string' ? first : first?.pubkey;
  const fee = tx?.meta?.fee;
  if (typeof payer !== 'string' || !Number.isSafeInteger(fee) || fee < 0 || !tx?.meta || !('err' in tx.meta)) return null;
  return {lamports:payer === address ? BigInt(fee) : 0n, paid:payer === address, failed:tx.meta.err !== null};
}
export function nftFromAsset(item, address) {
  if (!item || typeof item.id !== 'string' || item.ownership?.owner !== address || typeof item.compression?.compressed !== 'boolean') return null;
  if (!['V1_NFT','V2_NFT','ProgrammableNFT','MplCoreAsset'].includes(item.interface)) return null;
  if (item.burnt === true) return null;
  return {id:item.id,compressed:item.compression.compressed};
}
