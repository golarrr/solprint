export function categoryFromCoin(coin, mint) {
  if (!coin || typeof coin !== 'object' || coin.platforms?.solana !== mint || !Array.isArray(coin.categories))
    return 'unknown';
  const categories = coin.categories.filter(value=>typeof value === 'string');
  if (categories.some(value=>/^real world assets(?:\s*\(rwa\))?$/i.test(value) || /^tokenized (?:stocks|real estate|assets)$/i.test(value)))
    return 'rwa';
  if (categories.some(value=>/\bmeme\b/i.test(value))) return 'meme';
  return 'unknown';
}
