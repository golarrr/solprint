import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isSolanaAddress } from '../lib/address.mjs';
test('validates decoded 32-byte base58 public keys',()=>{assert.equal(isSolanaAddress('11111111111111111111111111111111'),true);assert.equal(isSolanaAddress('So11111111111111111111111111111111111111112'),true);assert.equal(isSolanaAddress('1111111111111111111111111111111'),false);assert.equal(isSolanaAddress('0OIl'),false);assert.equal(isSolanaAddress(''),false);});
