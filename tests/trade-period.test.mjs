import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {tradePeriod,tradeWindows,summarizeTrades} from '../lib/trade-period.mjs';

test('week, month and year use explicit UTC boundaries', () => {
  const now = new Date('2026-12-09T18:10:00Z');
  assert.equal(tradePeriod('week',now).start,'2026-12-03T00:00:00.000Z');
  assert.equal(tradePeriod('month',now).start,'2026-12-01T00:00:00.000Z');
  assert.equal(tradePeriod('year',now).start,'2026-01-01T00:00:00.000Z');
  assert.throws(()=>tradePeriod('all',now),/Invalid reporting period/);
});

test('30-day period contains only complete UTC days across a year boundary', () => {
  assert.deepEqual(tradePeriod('30days',new Date('2027-01-10T18:10:00Z')),{start:'2026-12-11T00:00:00.000Z',end:'2027-01-09T23:59:59.999Z'});
});

test('year range splits into contiguous windows shorter than 30 days', () => {
  const {start,end} = tradePeriod('year',new Date('2026-12-09T18:10:00Z'));
  const windows = tradeWindows(start,end);
  assert.equal(windows[0].from,start);
  assert.equal(windows.at(-1).to,end);
  assert.ok(windows.length > 11);
  for (let i=0;i<windows.length;i++) {
    assert.ok(Date.parse(windows[i].to)-Date.parse(windows[i].from) <= 29*86400000);
    if (i) assert.equal(windows[i].from,windows[i-1].to);
  }
});

test('deduplicates trade IDs without mistaking multiple pool legs for unique transactions', () => {
  const one = {id:'leg-1',signature:'signature-a',timestamp:'2026-12-09T21:15:00Z',fromMint:'mint-a',toMint:'mint-b'};
  const two = {id:'leg-2',signature:'signature-a',timestamp:'2026-12-09T21:16:00Z',fromMint:'mint-b',toMint:'mint-c'};
  const result = summarizeTrades([one,one,two,{...one,id:'outside',timestamp:'2026-12-10T00:00:00Z'}],
    '2026-12-09T00:00:00Z','2026-12-09T23:59:59Z');
  assert.equal(result.records,2);
  assert.equal(result.transactions,1);
  assert.equal(result.distinctMintsInTradeLegs,3);
  assert.equal(result.activeDaysUtc,1);
  assert.deepEqual(result.busiestHourUtc,{hour:21,transactions:1});
});

test('ranks non-quote mints and verified pool venues by distinct signatures', () => {
  const base = {timestamp:'2026-12-09T21:15:00Z',dex:'pumpswap'};
  const records = [
    {...base,id:'1',signature:'tx-a',fromMint:'So11111111111111111111111111111111111111112',toMint:'mint-x'},
    {...base,id:'2',signature:'tx-a',fromMint:'mint-x',toMint:'mint-y'},
    {...base,id:'3',signature:'tx-b',fromMint:'mint-x',toMint:'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'},
  ];
  const result = summarizeTrades(records,'2026-12-09T00:00:00Z','2026-12-10T00:00:00Z');
  assert.deepEqual(result.topTraded,[{mint:'mint-x',transactions:2,volumeUsd:null,pricedRecords:0,records:3},{mint:'mint-y',transactions:1,volumeUsd:null,pricedRecords:0,records:1}]);
  assert.deepEqual(result.topReceived,[{mint:'mint-x',transactions:1,volumeUsd:null,pricedRecords:0,records:1},{mint:'mint-y',transactions:1,volumeUsd:null,pricedRecords:0,records:1}]);
  assert.deepEqual(result.topSent,[{mint:'mint-x',transactions:2,volumeUsd:null,pricedRecords:0,records:2}]);
  assert.deepEqual(result.topVenues,[{dex:'pumpswap',transactions:2,volumeUsd:null,pricedRecords:0,records:3}]);
  assert.deepEqual(result.dailyActivity,[{date:'2026-12-09',transactions:2}]);
});

test('USD totals sum only priced pool legs while ranking by signatures', () => {
  const base = {timestamp:'2026-12-09T21:15:00Z',dex:'orca'};
  const records = [
    {...base,id:'one',signature:'tx-a',fromMint:'So11111111111111111111111111111111111111112',toMint:'mint-x',volumeUsd:'1.234'},
    {...base,id:'two',signature:'tx-a',fromMint:'mint-x',toMint:'mint-y',volumeUsd:'2.001'},
    {...base,id:'three',signature:'tx-b',fromMint:'mint-x',toMint:'mint-y',volumeUsd:null},
    {...base,id:'one',signature:'tx-a',fromMint:'mint-x',toMint:'mint-y',volumeUsd:'500'},
  ];
  const result = summarizeTrades(records,'2026-12-09T00:00:00Z','2026-12-10T00:00:00Z');
  assert.equal(result.records,3);
  assert.deepEqual(result.topTraded[0],{mint:'mint-x',transactions:2,volumeUsd:'$3.23',pricedRecords:2,records:3});
  assert.deepEqual(result.topReceived[0],{mint:'mint-y',transactions:2,volumeUsd:'$2.00',pricedRecords:1,records:2});
  assert.deepEqual(result.topVenues[0],{dex:'orca',transactions:2,volumeUsd:'$3.23',pricedRecords:2,records:3});
});

test('calendar counts signatures once per UTC date even with multi-hop pool legs', () => {
  const base={fromMint:'mint-a',toMint:'mint-b'};
  const result=summarizeTrades([
    {...base,id:'a',signature:'sig-a',timestamp:'2026-12-08T23:30:00Z'},
    {...base,id:'b',signature:'sig-a',timestamp:'2026-12-08T23:31:00Z'},
    {...base,id:'c',signature:'sig-b',timestamp:'2026-12-09T00:01:00Z'},
  ],'2026-12-08T00:00:00Z','2026-12-10T00:00:00Z');
  assert.equal(result.activeDaysUtc,2);
  assert.deepEqual(result.dailyActivity,[
    {date:'2026-12-08',transactions:1},
    {date:'2026-12-09',transactions:1},
  ]);
});

test('busiest hour counts signatures rather than pool legs and breaks ties by earliest UTC hour', () => {
  const base={fromMint:'mint-a',toMint:'mint-b'};
  const result=summarizeTrades([
    {...base,id:'a',signature:'sig-a',timestamp:'2026-12-08T20:00:00Z'},
    {...base,id:'b',signature:'sig-a',timestamp:'2026-12-08T20:01:00Z'},
    {...base,id:'c',signature:'sig-b',timestamp:'2026-12-08T08:00:00Z'},
    {...base,id:'d',signature:'sig-c',timestamp:'2026-12-08T08:01:00Z'},
  ],'2026-12-08T00:00:00Z','2026-12-09T00:00:00Z');
  assert.deepEqual(result.busiestHourUtc,{hour:8,transactions:2});
});
