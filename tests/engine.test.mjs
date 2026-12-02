import test from 'node:test';
import assert from 'node:assert/strict';
import {screenDocuments,validateFile,safeText,createReport} from '../dist/engine.js';
import {SAMPLE_DOCUMENTS,SAMPLE_FLAGS,SAMPLE_CASE} from '../dist/sample.js';
const doc=(text,extra={})=>({id:'upload-1',name:'record.txt',status:'ready',sample:false,locationType:'section',pages:[{number:1,text}],...extra});
test('screening flags uploaded text with the exact section and retained source excerpt',()=>{
 const source=doc('Interview notes. The witness could not identify the suspect. No further details are given.');
 const flags=screenDocuments([source]);
 assert.equal(flags.length,1);assert.equal(flags[0].category,'Witness evidence');assert.equal(flags[0].sample,false);assert.equal(flags[0].citations[0].page,1);assert.ok(source.pages[0].text.includes(flags[0].citations[0].quote));assert.equal(flags[0].status,'Unreviewed');
});
test('no cue does not produce invented findings and unreadable or sample records are excluded',()=>{
 assert.deepEqual(screenDocuments([doc('The hearing was held at the scheduled time.')]),[]);
 assert.deepEqual(screenDocuments([doc('Evidence was not disclosed.',{status:'needs-ocr'}),doc('Evidence was not disclosed.',{sample:true})]),[]);
 assert.deepEqual(screenDocuments(SAMPLE_DOCUMENTS),[]);
});
test('multiple uploads keep separate sources and cap excerpts without claiming completeness',()=>{
 const flags=screenDocuments([doc('Evidence was not disclosed. '.repeat(50)),doc('Counsel failed to investigate the alibi.',{id:'upload-2'})]);
 assert.equal(flags.length,2);assert.equal(flags[0].citations.length,5);assert.equal(flags[1].citations[0].docId,'upload-2');
});
test('all curated sample citations are present at their actual page locations',()=>{
 for(const f of SAMPLE_FLAGS) for(const c of f.citations){const source=SAMPLE_DOCUMENTS.find(d=>d.id===c.docId);assert.ok(source.pages.find(p=>p.number===c.page).text.includes(c.quote),`${f.id} source must exist`);}
});
test('validation rejects unsupported, empty, and oversized files',()=>{
 assert.equal(validateFile({name:'record.PDF',size:100}),null);assert.equal(validateFile({name:'record.docx',size:100}),null);assert.match(validateFile({name:'scan.png',size:100}),/PDF/);assert.match(validateFile({name:'record.txt',size:0}),/empty/);assert.match(validateFile({name:'record.pdf',size:21*1024*1024}),/20 MB/);
});
test('untrusted source text is escaped rather than interpreted as markup',()=>{assert.equal(safeText('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');});
test('export distinguishes fictional examples and uploaded text cues, includes notes and citations',()=>{
 const f={...SAMPLE_FLAGS[0],note:'Request delivery receipts',status:'Needs more records'};
 const report=createReport(SAMPLE_CASE,SAMPLE_DOCUMENTS,[f]);assert.match(report,/FICTIONAL EXAMPLE/);assert.match(report,/Request delivery receipts/);assert.match(report,/page 2/);assert.match(report,/Not legal advice/);
 const d=doc('Evidence was not disclosed to the defense.');const uploaded=createReport({name:'Demo'},[d],screenDocuments([d]));assert.match(uploaded,/UNVERIFIED TEXT CUE/);assert.match(uploaded,/section 1/);
 const noFlags=createReport({name:'Demo'},[doc('Ordinary text')],[]);assert.match(noFlags,/does not establish that the case is free of errors/);
});
