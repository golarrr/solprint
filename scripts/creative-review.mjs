/* Browser-only fixtures: never used by the application or production APIs. */
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || '/tmp/solprint-browser-check/node_modules/playwright-core/index.mjs');
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
const origin=process.env.REVIEW_ORIGIN || 'http://localhost:3000';
const phase=process.env.REVIEW_PHASE || 'after';
const dir=path.resolve('docs/creative-review',phase);
const address='8hTggPeAsizNdqg2FN9FQi8V4WaopYDyYPgWdh22qhx4';
async function fixture(){
 const {walletLegends}=await import('../lib/wallet-legends.mjs');
 const start='2025-12-13T00:00:00Z',end='2026-12-12T23:59:59Z';
 const mints=['Bonk111111111111111111111111111111111111111','Wif1111111111111111111111111111111111111111','Apple11111111111111111111111111111111111111'];
 const recent=Array.from({length:312},(_,i)=>({id:`fixture-${i}`,signature:`fixture-signature-${i}`,timestamp:new Date(Date.parse(start)+(i%83)*86400000).toISOString(),fromMint:'So11111111111111111111111111111111111111112',toMint:mints[i%3],dex:['meteora','raydium-clmm','pumpswap'][i%3],volumeUsd:'10'}));
 const insights={unknown:0,eligible:3,categories:{meme:208,rwa:104},memeMints:mints.slice(0,2).map(mint=>({mint,transactions:104,signatures:['fixture-signature-1']}))};
 const tokenMetadata=Object.fromEntries(mints.map((mint,i)=>[mint,{name:['Bonk','dogwifhat','Apple Extremely Long Tokenized Stock Name'][i],symbol:['BONK','WIF','AAPLX'][i],imageUrl:null,category:i===2?'rwa':'meme',categorySource:'fixture',listing:'verified',coinId:null,categories:[]} ]));
 return {fixture:true,period:'oneyear',requestedStart:start,requestedEnd:end,asOf:'2026-12-13T00:00:00Z',records:312,transactions:312,activeDaysUtc:83,distinctMintsInTradeLegs:3,busiestHourUtc:{hour:0,transactions:312},insights,coverage:{retrieval:'exhausted',providerHistory:'unknown',windowsRequested:13,windowsExhausted:13,windowsCapped:0,windowsFailed:0,requests:13},topTraded:mints.map(mint=>({mint,transactions:104,volumeUsd:'1040',records:104,pricedRecords:104})),topVenues:['meteora','raydium-clmm','pumpswap'].map(dex=>({dex,transactions:104,volumeUsd:'1040',records:104,pricedRecords:104})),topReceived:[],topSent:[],tokenMetadata,dailyActivity:Array.from({length:83},(_,i)=>({date:new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),transactions:i<63?4:3})),recent,legends:walletLegends(recent,{start,end,partial:false,insights}),pnl:{status:'unavailable'},memeActivity:{classified:2,unknown:0,checked:3,eligible:3},observedStart:start,observedEnd:end,windowIssues:[]};
}
(async()=>{
 await fs.mkdir(dir,{recursive:true});const data=await fixture();await fs.writeFile(path.join(dir,'fixture.json'),JSON.stringify(data,null,2));
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/home/kir7/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome',args:['--no-sandbox']});
 const report={phase,origin,fixture:true,environment:{browser:await browser.version(),headless:true,os:os.platform(),cpu:os.cpus()[0]?.model,cpuThreads:os.cpus().length},pages:[],errors:[]};
 const widths=process.env.REVIEW_FULL==='1'?[320,375,390,430,768,1024,1440,1920]:[1440,390];
 for(const width of widths){
  const page=await browser.newPage({viewport:{width,height:width<768?844:900},acceptDownloads:true});page.on('pageerror',e=>report.errors.push(e.message));
  await page.route('**/api/wallet/**',r=>r.request().url().includes('/history')?r.fulfill({json:data}):r.fulfill({status:503,json:{error:'Fixture: supplemental wallet unavailable'}}));
  await page.goto(origin,{waitUntil:"domcontentloaded"});await page.waitForTimeout(1000);await page.screenshot({path:path.join(dir,`landing-${width}.png`),fullPage:true});
  await page.goto(`${origin}/wrapped/${address}?period=oneyear`,{waitUntil:"domcontentloaded"});await page.locator('.wrapped-stage').waitFor({timeout:90000});
  const play=page.locator('button[data-playback-control][aria-label*="automatic slide playback"]');if((await play.getAttribute('aria-label'))?.includes('Pause'))await play.click();
  for(let chapter=0;chapter<7;chapter++){
   await page.waitForTimeout(1400);
   const actual=await page.locator('.wrapped-progress').getAttribute('aria-label');if(actual!==`Chapter ${chapter+1} of 7`)throw new Error(`Capture interrupted: expected chapter ${chapter+1}, got ${actual}`);await page.screenshot({path:path.join(dir,`chapter-${chapter+1}-${width}.png`),fullPage:true});
   report.pages.push({width,chapter:chapter+1,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),title:await page.locator('h1').first().textContent().catch(()=>null),clippedControls:await page.locator('button,a,input,select').evaluateAll(nodes=>nodes.filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.right>innerWidth+1||r.left< -1)}).map(e=>({text:e.textContent?.trim().slice(0,60),label:e.getAttribute('aria-label')})))});
   if(process.env.REVIEW_PROFILE==='1' && width===1440 && chapter<7){report.pages[report.pages.length-1].performance=await page.evaluate(()=>new Promise(resolve=>{const frames=[],tasks=[];let previous=0,start=0;const observer=new PerformanceObserver(list=>tasks.push(...list.getEntries().map(e=>({duration:e.duration,start:e.startTime}))));observer.observe({entryTypes:['longtask']});function frame(t){if(!start)start=t;if(previous)frames.push(t-previous);previous=t;if(t-start<3000)requestAnimationFrame(frame);else {observer.disconnect();const sorted=[...frames].sort((a,b)=>a-b);resolve({sampleMs:t-start,frames:frames.length,meanFrameMs:frames.reduce((a,b)=>a+b,0)/frames.length,p95FrameMs:sorted[Math.floor(sorted.length*.95)],framesOver25ms:frames.filter(n=>n>25).length,longTasks:tasks});}}requestAnimationFrame(frame)}));}
   if(chapter===5 && width===1440){const button=page.getByRole('button',{name:/Download (all legends|collection)/i});if(await button.count()){const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);await download.saveAs(path.join(dir,'achievement-export.png'));}}
   if(chapter===6 && width===1440){const button=page.getByRole('button',{name:/Download (image|your print)/i});if(await button.count()){await button.scrollIntoViewIfNeeded();const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);await download.saveAs(path.join(dir,'recap-export.png'));const select=page.getByLabel('Image format');if(await select.count()){await select.selectOption('story');await page.waitForTimeout(800);const [story]=await Promise.all([page.waitForEvent('download'),button.click()]);await story.saveAs(path.join(dir,'recap-story-export.png'));}}}
   if(chapter<6)await page.getByRole('button',{name:'Next chapter',exact:true}).click();
  }
  await page.close();
 }
 if(process.env.REVIEW_INTERACTIONS==='1'){
  const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('**/api/wallet/**',r=>r.request().url().includes('/history')?r.fulfill({json:data}):r.fulfill({status:503,json:{error:'Fixture unavailable'}}));
  await page.goto(`${origin}/wrapped/${address}?period=oneyear`,{waitUntil:"domcontentloaded"});await page.locator('.wrapped-stage').waitFor();await page.waitForTimeout(1000);
  const progress=()=>page.locator('.wrapped-progress').getAttribute('aria-label');const play=page.locator('button[data-playback-control][aria-label*="automatic slide playback"]');
  report.interactions={initial:await progress(),initialPlayback:await play.getAttribute('aria-label')};
  const music=page.locator('.recap-audio-button');if(await music.count()){await music.click();report.interactions.musicKeepsPlaying=(await play.getAttribute('aria-label')).includes('Pause');}
  await page.waitForTimeout(8500);report.interactions.autoAdvanced=await progress();
  await page.getByRole('button',{name:'Next chapter',exact:true}).click();await page.waitForTimeout(600);report.interactions.manualPauses=(await play.getAttribute('aria-label')).includes('Play');
  const paused=await progress();await page.waitForTimeout(1200);report.interactions.pauseStable=paused===await progress();
  await play.click();report.interactions.resume=(await play.getAttribute('aria-label')).includes('Pause');
  for(let i=0;i<6;i++){await page.keyboard.press(i%2?'ArrowLeft':'ArrowRight');await page.waitForTimeout(70);}await page.waitForTimeout(1000);report.interactions.rapidNavigationVisible=await page.locator('.wrapped-stage').isVisible();
  await page.close();
  const motionPage=await browser.newPage({viewport:{width:390,height:844}});await motionPage.route('**/api/wallet/**',r=>r.request().url().includes('/history')?r.fulfill({json:data}):r.fulfill({status:503,json:{}}));
  await motionPage.goto(`${origin}/wrapped/${address}?period=oneyear`,{waitUntil:'domcontentloaded'});await motionPage.locator('.wrapped-stage').waitFor();
  const motionPlay=motionPage.locator('button[data-playback-control][aria-label*="automatic slide playback"]');if((await motionPlay.getAttribute('aria-label'))?.includes('Pause'))await motionPlay.click();
  await motionPage.getByRole('button',{name:'Next chapter',exact:true}).click();await motionPage.locator('.wrapped-ranking .token-avatar').first().waitFor();await motionPage.waitForTimeout(1400);
  const avatar=motionPage.locator('.wrapped-ranking .token-avatar').first(),transform=()=>avatar.evaluate(e=>getComputedStyle(e).transform);const before=await transform();await motionPage.waitForTimeout(800);const moving=await transform();
  await motionPage.getByRole('button',{name:'Pause ambient artwork'}).click();const pausedTransform=await transform();await motionPage.waitForTimeout(800);report.interactions.tokenAmbientMoves=before!==moving;report.interactions.tokenAmbientPauses=pausedTransform===await transform();await motionPage.close();
  const reduced=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});await reduced.route('**/api/wallet/**',r=>r.request().url().includes('/history')?r.fulfill({json:data}):r.fulfill({status:503,json:{}}));await reduced.goto(`${origin}/wrapped/${address}?period=oneyear`,{waitUntil:"domcontentloaded"});await reduced.locator('.wrapped-stage').waitFor();report.interactions.reducedDefaultPaused=(await reduced.locator('button[data-playback-control][aria-label*="automatic slide playback"]').getAttribute('aria-label')).includes('Play');await reduced.screenshot({path:path.join(dir,'reduced-motion-390.png'),fullPage:true});await reduced.close();
 }

 if(process.env.REVIEW_EDGE==='1'){
  report.edges=[];
  for(const mode of ['empty','sparse','large','failure']){
   const sample=structuredClone(data);if(mode==='empty'||mode==='sparse'){sample.transactions=mode==='empty'?0:1;sample.activeDaysUtc=mode==='empty'?0:1;sample.recent=sample.recent.slice(0,sample.transactions);sample.dailyActivity=sample.dailyActivity.slice(0,sample.activeDaysUtc);sample.topTraded=sample.topTraded.slice(0,sample.transactions);sample.topVenues=sample.topVenues.slice(0,sample.transactions);sample.insights={unknown:sample.transactions,eligible:sample.transactions,categories:{meme:0,rwa:0},memeMints:[]};const {walletLegends}=await import('../lib/wallet-legends.mjs');sample.legends=walletLegends(sample.recent,{start:sample.requestedStart,end:sample.requestedEnd,partial:false,insights:sample.insights});}if(mode==='large'){sample.transactions=987654321;sample.topTraded[0].transactions=123456789;}
   const page=await browser.newPage({viewport:{width:320,height:568}});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/api/wallet/**',r=>r.request().url().includes('/history')?r.fulfill(mode==='failure'?{status:429,json:{error:'Fixture: rate limit reached. Try again shortly.'}}:{json:sample}):r.fulfill({status:503,json:{}}));await page.goto(`${origin}/wrapped/${address}?period=oneyear`,{waitUntil:"domcontentloaded"});await page.waitForTimeout(2200);await page.screenshot({path:path.join(dir,`edge-${mode}-320.png`),fullPage:true});report.edges.push({mode,errors,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)});await page.close();
  }
 }
 await fs.writeFile(path.join(dir,'report.json'),JSON.stringify(report,null,2));await browser.close();console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e);process.exit(1)});
