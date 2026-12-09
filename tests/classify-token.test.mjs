import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {categoryFromCoin} from '../lib/classify-token.mjs';

test('requires exact Solana mint matching before assigning a CoinGecko category', () => {
  const coin = {platforms:{solana:'verified-mint'},categories:['Solana Ecosystem','Meme']};
  assert.equal(categoryFromCoin(coin,'verified-mint'),'meme');
  assert.equal(categoryFromCoin(coin,'different-mint'),'unknown');
  assert.equal(categoryFromCoin({platforms:{solana:'verified-mint'},categories:['Real World Assets (RWA)']},'verified-mint'),'rwa');
  assert.equal(categoryFromCoin({platforms:{solana:'verified-mint'},categories:['Solana Ecosystem']},'verified-mint'),'unknown');
  assert.equal(categoryFromCoin({platforms:{solana:'verified-mint'},categories:['Pump Fun']},'verified-mint'),'unknown');
});
