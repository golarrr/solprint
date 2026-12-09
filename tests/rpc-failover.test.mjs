import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {requestRpc,rpcEndpoints} from '../lib/rpc-failover.mjs';

const endpoints = ['https://primary.example','https://fallback.example'];

test('accepts HTTPS endpoints only and avoids a duplicate fallback', () => {
  assert.deepEqual(rpcEndpoints({SOLANA_RPC_URL:endpoints[0],SOLANA_RPC_FALLBACK_URL:endpoints[0]}),[endpoints[0]]);
  assert.throws(() => rpcEndpoints({SOLANA_RPC_URL:'http://unsafe.example'}),/HTTPS/);
});

test('falls back on a provider failure and reports it', async () => {
  const calls = [];
  let fellBack = false;
  const result = await requestRpc('getBalance',[],{
    endpoints,
    fetchImpl:async url => {
      calls.push(url);
      return url === endpoints[0] ? {ok:false,status:429} : {ok:true,json:async()=>({result:{value:7}})};
    },
    onFallback:()=>{fellBack = true;},
  });
  assert.deepEqual(calls,endpoints);
  assert.deepEqual(result,{value:7});
  assert.equal(fellBack,true);
});

test('does not retry a bad request against the fallback', async () => {
  let calls = 0;
  await assert.rejects(requestRpc('invalid',[],{
    endpoints,
    fetchImpl:async()=>{calls++;return {ok:false,status:400};},
  }),/Invalid Solana RPC request/);
  assert.equal(calls,1);
});

test('rejects invalid JSON-RPC envelopes without exposing provider details', async () => {
  await assert.rejects(requestRpc('getBalance',[],{
    endpoints,
    fetchImpl:async()=>({ok:true,json:async()=>({error:{message:'private provider message'}})}),
  }),/providers are unavailable/);
});
