const alphabet = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export function isSolanaAddress(value) {
  if (typeof value !== 'string' || value.length < 32 || value.length > 44) return false;
  let number = 0n;
  for (const char of value) { const digit = alphabet.indexOf(char); if (digit < 0) return false; number = number * 58n + BigInt(digit); }
  let bytes = 0; while (number > 0n) { number >>= 8n; bytes++; }
  let leading = 0; while (value[leading] === '1') leading++;
  return bytes + leading === 32;
}
