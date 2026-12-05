import test from 'node:test';
import assert from 'node:assert/strict';
import {screenDocuments,SCREENING_VERSION} from '../dist/engine.js';
import {extractLegalCitations,lawForFinding,lawGuideMarkup} from '../dist/legal-sources.js';
import {reviewScope} from '../dist/review-scope.js';
import {documentCheckSummary} from '../dist/screening-view.js';
import {SAMPLE_CASE,SAMPLE_DOCUMENTS,SAMPLE_FLAGS} from '../dist/sample.js';
const doc=(text,extra={})=>({id:'court',name:'fictional-order.pdf',sample:false,status:'ready',locationType:'page',pages:[{number:1,text}],...extra});

test('PDF line wrapping, hyphenation, ligatures, and whitespace preserve exact source excerpts',()=>{
  const source=doc('The evidence was not\n   dis-\nclosed to the defense. The oﬃcer says counsel failed\tto investigate the alibi.');
  const findings=screenDocuments([source]);
  assert.ok(findings.some(f=>f.ruleId==='disclosure'));assert.ok(findings.some(f=>f.ruleId==='representation'));
  for(const f of findings)for(const c of f.citations){assert.ok(source.pages[0].text.includes(c.quote));assert.ok(source.pages[0].text.includes(c.match));}
  assert.match(findings[0].citations[0].match,/dis-\nclosed/);
});
test('a court order discussing or rejecting claims produces discussion labels, not invented errors',()=>{
  const source=doc('The court rejected the Brady claim. The ineffective assistance of counsel claim was denied. Petitioner alleges prosecutorial misconduct. The Batson challenge was rejected.');
  const flags=screenDocuments([source]);
  for(const id of ['disclosure','representation','prosecution','jury'])assert.ok(flags.some(f=>f.ruleId===id));
  assert.ok(flags.every(f=>f.kind==='issue-mentioned'&&f.status==='Unreviewed'));
  assert.ok(flags.every(f=>/not a newly detected error/.test(f.explanation)));
});
test('ordinary court boilerplate and unreadable scans do not produce fabricated review items',()=>{
  assert.deepEqual(screenDocuments([doc('The court convened at 9:00 a.m. The matter was continued by agreement.')]),[]);
  assert.deepEqual(screenDocuments([doc('Brady violation',{status:'needs-ocr'})]),[]);
});
test('new issue categories remain source-linked and limited to the uploaded document',()=>{
  const source=doc('An involuntary guilty plea is alleged. The speedy trial claim was denied. Counsel raised a sentencing error and a Miranda violation.');
  const flags=screenDocuments([source]);
  for(const id of ['plea','speedy','sentence','search'])assert.ok(flags.some(f=>f.ruleId===id));
  assert.ok(flags.every(f=>f.citations.every(c=>c.docId==='court'&&c.page===1)));
});
test('research links are topic-based, and federal sentence rules are not assigned to a state case',()=>{
  const f={ruleId:'disclosure',title:'<private case name>'};
  const law=lawForFinding(f,'Illinois · State court');
  assert.ok(law.sources.some(s=>s.title==='Brady v. Maryland'));
  assert.ok(!decodeURIComponent(law.searchUrl).includes('private'));
  assert.equal(lawForFinding({ruleId:'sentence'},'Illinois · State court').sources.length,0);
  assert.equal(lawForFinding({ruleId:'sentence'},'Federal court').sources.length,1);
  assert.match(lawGuideMarkup(f),/curated guide/);
});
test('document citations resolve to public lookups without adding names or excerpts to searches',()=>{
  const links=extractLegalCitations([doc('Alex Private argues under 18 U.S.C. § 3161(a), 28 U.S.C. § 2254, and 466 U.S. 668. Also cites 999 U.S. 999.')]);
  assert.ok(links.some(c=>c.url==='https://www.law.cornell.edu/uscode/text/18/3161'));
  assert.ok(links.some(c=>c.url==='https://www.law.cornell.edu/supremecourt/text/466/668'));
  assert.ok(links.every(c=>!decodeURIComponent(c.url).includes('Private')));
});
test('uploaded review scope keeps sample records, names, and findings out of actual-file results',()=>{
  const uploaded=doc('Evidence was not disclosed to the defense.'),flags=screenDocuments([uploaded]);
  const state={caseInfo:SAMPLE_CASE,documents:[...SAMPLE_DOCUMENTS,uploaded],flags:[...SAMPLE_FLAGS,...flags]};
  const view=reviewScope(state);
  assert.equal(view.documents.length,1);assert.equal(view.flags.length,1);assert.equal(view.caseInfo.sample,false);
  assert.equal(view.caseInfo.name,'Your document review');assert.equal(state.documents.length,7);
  const emptied=reviewScope({...state,documents:SAMPLE_DOCUMENTS,flags:SAMPLE_FLAGS,uploadReviewStarted:true});
  assert.equal(emptied.documents.length,0);assert.equal(emptied.flags.length,0);
});
test('per-file result distinguishes no match, incomplete extraction, old checks, and unreadable input',()=>{
  const source=doc('The court convened and set the next scheduled hearing date.',{screening:{version:SCREENING_VERSION}});
  const result=documentCheckSummary(source,[]);assert.equal(result.checked,true);assert.equal(result.matches.length,0);assert.equal(result.unreadable,false);
  const partial=doc('A complete readable paragraph of court text.',{pages:[{number:1,text:'A complete readable paragraph of court text.'},{number:2,text:''}]});
  assert.equal(documentCheckSummary(partial,[]).partial,true);
  const unreadable=documentCheckSummary(doc('',{status:'needs-ocr',screening:{version:SCREENING_VERSION,status:'unreadable'}}),[]);
  assert.equal(unreadable.unreadable,true);assert.equal(unreadable.checked,false);
  assert.equal(documentCheckSummary(doc('Ordinary court text.'),[]).checked,false);
});
