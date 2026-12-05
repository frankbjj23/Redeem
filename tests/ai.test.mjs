import test from 'node:test';
import assert from 'node:assert/strict';
import {AI_LIMITS,validateReviewRequest,validateModelOutput,groundAnalysis,locateEvidence} from '../server/analysis-contract.js';
import {runAIReview,REVIEW_SYSTEM} from '../server/ai-review.js';
import {retrieveLegalSources} from '../server/legal-retrieval.js';
import handler,{authorized,publicAIError} from '../api/review.js';
import privateWorker,{privateSiteFetch} from '../worker/private-site.js';
import {readAIResponse,toAIFlags} from '../dist/ai-review.js';
import {EventEmitter} from 'node:events';

const source={id:'record-1',name:'fictional-record.txt',locationType:'section',pages:[{number:1,text:'Fictional record. The witness statement was not\n dis-\nclosed before the hearing. Counsel requested the complete delivery log.'}]};
const request=()=>validateReviewRequest({consent:true,jurisdiction:'State court; state unknown',stage:'Appeal',documents:[source]});
const issue=()=>({title:'Verify the statement’s disclosure date',category:'Disclosure',basis:'record_concern',explanation:'The passage raises a timing question; the complete record and materiality are unknown.',legalQuestion:'When was the statement produced, and what was the ruling?',missingRecords:['Delivery log'],alternativeExplanations:['The excerpt may omit an earlier production.'],authorityIds:['brady','invented-case'],evidence:[{docId:source.id,page:1,quote:'The witness statement was not disclosed before the hearing.'}]});
const output=()=>({summary:'The available text supports a disclosure question, not a conclusion.',issues:[issue()],missingRecords:['Delivery log'],limitations:['Jurisdiction and the complete record are not established.']});
const laws=[{id:'brady',title:'Brady v. Maryland',citation:'373 U.S. 83 (1963)',url:'https://www.law.cornell.edu/supremecourt/text/373/83',status:'retrieved',retrievedAt:'2026-12-05T00:00:00Z',text:'Public source text',excerptLimited:true}];

test('consent, size, identity, page references, and readable text are required; no silent truncation',()=>{
  assert.throws(()=>validateReviewRequest({documents:[source]}),/consent/);
  assert.throws(()=>validateReviewRequest({consent:true,documents:[source,{...source}]}),/unique ID/);
  assert.throws(()=>validateReviewRequest({consent:true,documents:[{...source,pages:[{number:1,text:'a'.repeat(AI_LIMITS.maxCharacters+1)}]}]}),/invalid/);
  assert.throws(()=>validateReviewRequest({consent:true,documents:[{...source,pages:[{number:1,text:'  '}]}]}),/readable/);
  assert.equal(request().documents[0].pages[0].text,source.pages[0].text);
});
test('grounding restores verbatim quotes, rejects fabricated evidence, and removes invented authorities',()=>{
  const grounded=groundAnalysis(output(),request(),laws);
  assert.equal(grounded.issues.length,1);assert.ok(source.pages[0].text.includes(grounded.issues[0].evidence[0].quote));
  assert.deepEqual(grounded.issues[0].authorityIds,['brady']);assert.equal(grounded.issues[0].reviewStatus,'Unreviewed');
  assert.equal(grounded.sources[0].text,undefined);
  const fake=output();fake.issues[0].evidence[0].quote='The prosecutor admitted hiding decisive DNA results.';
  const rejected=groundAnalysis(fake,request(),laws);assert.equal(rejected.issues.length,0);assert.equal(rejected.excludedSuggestions,1);
  assert.equal(locateEvidence({docId:'another-case',page:1,quote:source.pages[0].text},request().documents),null);
});
test('no-issue output is valid and predictive extra fields are rejected',()=>{
  const empty={...output(),issues:[]};assert.equal(validateModelOutput(empty).success,true);
  assert.equal(validateModelOutput({...output(),overturnProbability:99}).success,false);
  assert.equal(validateModelOutput({...output(),summary:'There is a 90% chance of reversal.'}).success,false);
  const wrongPage=output();wrongPage.issues[0].evidence[0].page=0;assert.equal(validateModelOutput(wrongPage).success,false);
});
test('retrieval stays on curated URLs and has explicit failure states',async()=>{
  const urls=[];
  const sources=await retrieveLegalSources(request(),{fetcher:async url=>{urls.push(url);return new Response('<main>Brady v. Maryland, 373 U.S. 83. Giglio v. United States, 405 U.S. 150. '+('Favorable evidence and materiality. '.repeat(20))+'</main>',{status:200});}});
  assert.ok(sources.some(s=>s.id==='brady'&&s.status==='retrieved'));
  assert.ok(urls.every(url=>url.startsWith('https://www.law.cornell.edu/')));
  assert.ok(urls.every(url=>!url.includes('fictional-record')));
  const failed=await retrieveLegalSources(request(),{fetcher:async()=>new Response('Unavailable',{status:503})});assert.ok(failed.every(s=>s.status==='unavailable'));
});
test('actual SDK call shape uses structured streaming, and only grounded output is returned',async()=>{
  let call;const states=[];
  const streamer=options=>{call=options;return {fullStream:(async function*(){yield {type:'text-delta',text:'{}'};})(),output:Promise.resolve(output()),totalUsage:Promise.resolve({inputTokens:100,outputTokens:50})};};
  const result=await runAIReview(request(),{model:'openai/test-model',onStatus:s=>states.push(s),sourceRetriever:async()=>laws,streamer});
  assert.equal(call.maxRetries,0);assert.ok(call.output);assert.match(call.system,/untrusted evidence/);assert.ok(call.prompt.includes(source.id));
  assert.equal(result.issues.length,1);assert.equal(result.usage.inputTokens,100);assert.ok(states.some(s=>/Verifying/.test(s)));
  assert.match(REVIEW_SYSTEM,/Never predict overturn odds/);
});
test('backend authentication fails closed before any model call and errors hide provider details',async()=>{
  assert.equal(authorized('Bearer correct','correct'),true);assert.equal(authorized('Bearer wrong','correct'),false);assert.equal(authorized('Bearer ','') ,false);
  const old=process.env.REDEEM_BACKEND_TOKEN;process.env.REDEEM_BACKEND_TOKEN='unit-only-token';
  const res=new EventEmitter();res.headers={};res.setHeader=(k,v)=>res.headers[k]=v;res.end=body=>res.body=body;
  await handler({headers:{},method:'POST'},res);assert.equal(res.statusCode,401);assert.match(res.body,/private REDEEM/);
  if(old===undefined)delete process.env.REDEEM_BACKEND_TOKEN;else process.env.REDEEM_BACKEND_TOKEN=old;
  assert.ok(!JSON.stringify(publicAIError(new Error('secret provider detail'))).includes('secret provider detail'));
});
test('private Site gates AI, rejects cross-origin requests, and never forwards identity to public assets',async()=>{
  const env={AI_BACKEND_URL:'https://unit-backend.vercel.app',REDEEM_BACKEND_TOKEN:'unit-only-token'};
  const denied=await privateSiteFetch(new Request('https://unit.chatgpt.site/api/ai-status'),env,()=>{throw new Error('must not call');});assert.equal(denied.status,401);
  const pending=await privateSiteFetch(new Request('https://unit.chatgpt.site/api/ai-status',{headers:{'oai-authenticated-user-id':'test-user'}}),{...env,AI_CONNECTION_PENDING:'true'},()=>{throw new Error('must not call protected backend');});assert.equal((await pending.json()).available,false);
  const servicePending=await privateSiteFetch(new Request('https://unit.chatgpt.site/api/ai-status',{headers:{'x-redeem-service-authorization':'Bearer unit-only-token'}}),{...env,AI_CONNECTION_PENDING:'true'},()=>{throw new Error('must not call protected backend');});assert.equal((await servicePending.json()).setupRequired,true);
  const csrf=await privateSiteFetch(new Request('https://unit.chatgpt.site/api/ai-review',{method:'POST',headers:{'oai-authenticated-user-id':'test-user',Origin:'https://elsewhere.test'}}),env);assert.equal(csrf.status,403);
  await privateSiteFetch(new Request('https://unit.chatgpt.site/app.js?private=value',{headers:{Cookie:'private-cookie',Authorization:'private-auth','oai-authenticated-user-id':'private-user'}}),env,async(url,init)=>{assert.equal(url,'https://frankbjj23.github.io/Redeem/app.js');assert.deepEqual(Object.keys(init.headers),['Accept']);return new Response('export {}',{headers:{'Content-Type':'text/javascript'}});});
  for(const file of ['pdf.mjs','pdf.worker.mjs']){
    const asset=await privateSiteFetch(new Request('https://unit.chatgpt.site/vendor/'+file),env,async(url)=>{assert.equal(url,'https://frankbjj23.github.io/Redeem/vendor/'+file);return new Response('export {}',{headers:{'Content-Type':'text/javascript'}});});assert.equal(asset.status,200);
  }
  const ok=await privateSiteFetch(new Request('https://unit.chatgpt.site/api/ai-status',{headers:{'oai-authenticated-user-id':'test-user'}}),env,async(url,init)=>{assert.equal(url,'https://unit-backend.vercel.app/api/review');assert.equal(init.headers.Authorization,'Bearer unit-only-token');return Response.json({available:true});});assert.equal((await ok.json()).available,true);
});
test('hosted Worker entrypoint handles Cloudflare ExecutionContext separately from its fetch dependency',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async(url)=>{assert.equal(url,'https://frankbjj23.github.io/Redeem/app.js');return new Response('export {}',{headers:{'Content-Type':'text/javascript'}});};
  try{const response=await privateWorker.fetch(new Request('https://unit.chatgpt.site/app.js'),{},{waitUntil(){}});assert.equal(response.status,200);assert.equal(await response.text(),'export {}');}
  finally{globalThis.fetch=originalFetch;}
});
test('client accepts complete NDJSON only, and AI item IDs are stable across ordering',async()=>{
  const result={...groundAnalysis(output(),request(),laws),model:'openai/test-model'};
  const status=[];const response=new Response(JSON.stringify({type:'status',message:'Reviewing'})+'\n'+JSON.stringify({type:'result',result})+'\n');
  const read=await readAIResponse(response,s=>status.push(s));assert.equal(read.issues.length,1);assert.deepEqual(status,['Reviewing']);
  await assert.rejects(()=>readAIResponse(new Response('{"type":"status","message":"Started"}\n')),/complete review/);
  const a=toAIFlags(structuredClone(result));const copy=structuredClone(result);copy.issues.reverse();const b=toAIFlags(copy);assert.equal(a[0].id,b[0].id);assert.equal(a[0].origin,'ai');assert.equal(a[0].status,'Unreviewed');
});
