import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {formatAmount,formatDisplayAmount,formatUsdEstimate,formatUsdPrice,compareHoldingValue,holdingValueOverOneDollar} from '../lib/amount.mjs';

test('formats exact raw token amounts without floating point rounding', () => {
  assert.equal(formatAmount('0', 9), '0');
  assert.equal(formatAmount('1', 9), '0.000000001');
  assert.equal(formatAmount('1234567890', 9), '1.23456789');
  assert.equal(formatAmount('900719925474099312345', 6), '900,719,925,474,099.312345');
  assert.equal(formatAmount('2500', 0), '2,500');
});

test('rejects invalid token amounts', () => {
  assert.throws(() => formatAmount('1.5', 9));
  assert.throws(() => formatAmount('-1', 9));
  assert.throws(() => formatAmount('1', -1));
});

test('estimates token USD without unsafe floating point or invented values', () => {
  assert.equal(formatUsdEstimate('123456789',6,'0.123456789'),'$15.24');
  assert.equal(formatUsdEstimate('1',9,'0.01'),'<'+'$0.01');
  assert.equal(formatUsdEstimate('900719925474099312345',6,'1.25'),'$1,125,899,906,842,624.14');
  assert.equal(formatUsdEstimate('1',9,null),null);
  assert.equal(formatUsdEstimate('1',9,'oops'),null);
});

test('display quantities and prices use no more than two decimal places', () => {
  assert.equal(formatDisplayAmount('12345678',6),'12.35');
  assert.equal(formatDisplayAmount('1',9),'<0.01');
  assert.equal(formatDisplayAmount('1000000000',9),'1');
  assert.equal(formatUsdPrice('0.00000012'),'<'+'$0.01');
  assert.equal(formatUsdPrice('12.3456'),'$12.35');
  assert.equal(formatUsdPrice(null),null);
});

test('ranks holding value exactly, including sub-cent values', () => {
  const large={amountRaw:'900719925474099312345',decimals:9,priceUsd:'0.0000001'};
  const small={amountRaw:'1',decimals:9,priceUsd:'0.0000001'};
  assert.equal(compareHoldingValue(large,small),-1);
  assert.equal(compareHoldingValue(small,large),1);
  assert.equal(compareHoldingValue(small,small),0);
});

test('strict dollar threshold uses exact values, not rounded display amounts', () => {
  const base={amountRaw:'1000',decimals:3,priceUsd:'1'};
  assert.equal(holdingValueOverOneDollar(base),false);
  assert.equal(holdingValueOverOneDollar({...base,priceUsd:'1.004'}),true);
  assert.equal(holdingValueOverOneDollar({...base,priceUsd:'0.999'}),false);
  assert.equal(holdingValueOverOneDollar({...base,priceUsd:null}),false);
});
