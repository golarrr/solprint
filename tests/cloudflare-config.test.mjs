import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PHASE_DEVELOPMENT_SERVER,PHASE_PRODUCTION_BUILD} from 'next/constants.js';
import nextConfig from '../next.config.mjs';

test('production uses the .next output expected by OpenNext and dev stays separate',()=>{
 const prod=nextConfig(PHASE_PRODUCTION_BUILD),dev=nextConfig(PHASE_DEVELOPMENT_SERVER);
 assert.ok(prod.distDir===undefined || prod.distDir==='.next');
 assert.notEqual(dev.distDir ?? '.next',prod.distDir ?? '.next');
});

test('Cloudflare binds the OpenNext Worker and assets with Node compatibility',async()=>{
 const config=JSON.parse(await readFile(new URL('../wrangler.jsonc',import.meta.url),'utf8'));
 assert.equal(config.main,'.open-next/worker.js');
 assert.equal(config.assets.directory,'.open-next/assets');
 assert.equal(config.assets.binding,'ASSETS');
 assert.ok(config.compatibility_flags.includes('nodejs_compat'));
 assert.ok(config.compatibility_date>='2024-09-23');
});

test('Next build stays separate from the OpenNext build and deploy commands',async()=>{
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
 assert.equal(pkg.scripts.build,'next build');
 assert.equal(pkg.scripts['cf:build'],'opennextjs-cloudflare build');
 assert.equal(pkg.scripts['cf:deploy'],'opennextjs-cloudflare deploy');
 assert.ok(pkg.dependencies['@opennextjs/cloudflare']);
 assert.ok(pkg.devDependencies.wrangler);
});
