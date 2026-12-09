export function formatAmount(raw, decimals) {
  if (!/^\d+$/.test(raw) || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw new Error('Invalid token amount.');
  const digits = raw.padStart(decimals + 1, '0');
  const whole = decimals ? digits.slice(0, -decimals) : digits;
  const fraction = decimals ? digits.slice(-decimals).replace(/0+$/, '') : '';
  return `${BigInt(whole).toLocaleString('en-US')}${fraction ? `.${fraction}` : ''}`;
}

export function formatDisplayAmount(raw, decimals) {
  if (!/^\d+$/.test(raw) || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) throw new Error('Invalid token amount.');
  const scale = 10n ** BigInt(decimals);
  const roundedHundredths = (BigInt(raw) * 100n + scale / 2n) / scale;
  if (BigInt(raw) > 0n && roundedHundredths === 0n) return '<0.01';
  const whole = (roundedHundredths / 100n).toLocaleString('en-US');
  const fraction = (roundedHundredths % 100n).toString().padStart(2,'0').replace(/0+$/,'');
  return `${whole}${fraction ? `.${fraction}` : ''}`;
}

export function formatUsdPrice(value) {
  const cents = usdCents(value);
  if (cents === null) return null;
  if (value && cents === 0n && !/^0(?:\.0+)?$/.test(value)) return '<$0.01';
  return formatUsdCents(cents);
}

export function compareHoldingValue(a, b) {
  const parse = token => {
    if (!/^\d+$/.test(token.amountRaw) || !Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 255 ||
      typeof token.priceUsd !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(token.priceUsd)) throw new Error('Invalid holding value.');
    const [whole,fraction=''] = token.priceUsd.split('.');
    return {numerator:BigInt(token.amountRaw)*BigInt(whole+fraction),denominator:10n**BigInt(token.decimals+fraction.length)};
  };
  const left=parse(a),right=parse(b);
  return left.numerator*right.denominator > right.numerator*left.denominator ? -1 :
    left.numerator*right.denominator < right.numerator*left.denominator ? 1 : 0;
}

export function holdingValueOverOneDollar(token) {
  if (!/^\d+$/.test(token.amountRaw) || !Number.isInteger(token.decimals) || token.decimals < 0 || token.decimals > 255 ||
    typeof token.priceUsd !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(token.priceUsd)) return false;
  const [whole,fraction=''] = token.priceUsd.split('.');
  return BigInt(token.amountRaw)*BigInt(whole+fraction) > 10n**BigInt(token.decimals+fraction.length);
}

export function formatUsdEstimate(raw, decimals, priceUsd) {
  if (!/^\d+$/.test(raw) || !Number.isInteger(decimals) || decimals < 0 || decimals > 255 ||
    typeof priceUsd !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(priceUsd)) return null;
  const [whole, fraction = ''] = priceUsd.split('.');
  const numerator = BigInt(raw) * BigInt(whole + fraction) * 100n;
  const denominator = 10n ** BigInt(decimals + fraction.length);
  const cents = (numerator + denominator / 2n) / denominator;
  if (numerator > 0n && cents === 0n) return '<$0.01';
  return formatUsdCents(cents);
}

export function usdCents(value) {
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) return null;
  const [whole,fraction=''] = value.split('.');
  const denominator = 10n ** BigInt(fraction.length);
  return (BigInt(whole+fraction)*100n+denominator/2n)/denominator;
}

export function formatUsdCents(cents) {
  if (typeof cents !== 'bigint' || cents < 0n) throw new Error('Invalid USD cents.');
  return `$${(cents / 100n).toLocaleString('en-US')}.${(cents % 100n).toString().padStart(2,'0')}`;
}
