import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateCompensation,estimateCsv,estimateReport,utcDate} from '../dist/compensation.js';
import {STATES,COMPENSATION_RULES,getCompensationRule} from '../dist/compensation-rules.js';
const TODAY='2026-12-02';
const input=(extra={})=>({system:'state',claimState:'CA',facilityState:'CA',start:'2020-01-01',end:'2021-01-01',includeEnd:false,assumedEligible:true,exclusions:[],...extra});
const estimate=extra=>estimateCompensation(input(extra),TODAY);

test('California uses actual days, with explicit end-day inclusion and UTC leap-day counting',()=>{
 assert.equal(estimate({start:'2020-02-28',end:'2020-03-01'}).totalLow,280);
 assert.equal(estimate({start:'2020-02-28',end:'2020-03-01',includeEnd:true}).totalLow,420);
 assert.equal(estimate({start:'2026-01-01',end:'2026-01-01',includeEnd:true}).totalLow,140);
 assert.equal(estimate({start:'2026-03-07',end:'2026-03-10'}).totalDays,3);
});
test('federal conviction controls despite facility location and preserves a 12-month leap-year ceiling',()=>{
 const r=estimate({system:'federal',facilityState:'CA'});
 assert.equal(r.code,'FED');assert.equal(r.totalDays,366);assert.equal(r.totalLow,50000);assert.equal(r.rule.kind,'ceiling');
 assert.equal(estimate({system:'federal',deathSentence:true}).totalLow,100000);
 assert.equal(estimate({system:'federal',start:'2020-02-29',end:'2021-02-28'}).totalLow,50000);
});
test('annual base and death alternatives follow their own conventions',()=>{
 assert.equal(estimate({claimState:'TX'}).totalLow,80000);
 assert.equal(estimate({claimState:'MI',qualifyingEventDate:'2020-01-01'}).totalLow,50000);
 assert.equal(estimate({claimState:'MI',qualifyingEventDate:'2020-01-01',end:'2020-01-02'}).totalLow,136.99);
 assert.equal(estimate({claimState:'ID'}).totalLow,62169.86);
 assert.equal(estimate({claimState:'ID',end:'2020-12-31',deathSentence:true}).totalLow,75000);
});
test('overlapping exclusions are unioned and each day is counted once',()=>{
 const r=estimate({start:'2026-01-01',end:'2026-01-11',exclusions:[{start:'2026-01-02',end:'2026-01-05'},{start:'2026-01-04',end:'2026-01-07'}]});
 assert.equal(r.totalDays,10);assert.equal(r.excludedDays,5);assert.equal(r.eligibleDays,5);assert.equal(r.totalLow,700);assert.equal(r.ledger.filter(d=>d.excluded).length,5);
});
test('annual and shared caps are applied before displaying the final base component',()=>{
 const wi=estimate({claimState:'WI',start:'2000-01-01',end:'2010-01-01'});assert.equal(wi.totalLow,25000);assert.equal(wi.grossLow,50000);assert.equal(wi.capApplied,true);assert.equal(wi.ledger.at(-1).cappedLow,25000);
 assert.equal(estimate({claimState:'NC',start:'2000-01-01',end:'2020-01-01'}).totalLow,750000);
 assert.equal(estimate({claimState:'LA',start:'2000-01-01',end:'2020-01-01'}).totalLow,400000);
});
test('range and minimum are distinct from a predicted or guaranteed payout',()=>{
 const vt=estimate({claimState:'VT'});assert.equal(vt.totalLow,30000);assert.equal(vt.totalHigh,60000);assert.equal(vt.rule.kind,'range');
 assert.equal(estimate({claimState:'MN'}).rule.kind,'minimum');
});
test('Oregon uses the petition-date rate window, not the historical custody year',()=>{
 const r=estimate({claimState:'OR',filingDate:'2026-12-02'});assert.equal(r.totalLow,72800);
 for(const date of ['2026-06-30','2027-07-01',''])assert.equal(estimate({claimState:'OR',filingDate:date}).ok,false);
 assert.equal(estimate({claimState:'OR',filingDate:'2026-07-01'}).ok,true);
 assert.equal(estimate({claimState:'OR',filingDate:'2027-06-30'}).ok,true);
});
test('unsupported or discretionary profiles have no invented zero-dollar award or federal fallback',()=>{
 for(const state of ['NY','WA','NV','IL','AK']){const r=estimate({claimState:state});assert.equal(r.ok,true);assert.equal(r.automatic,false);assert.equal(r.totalLow,null);assert.equal(r.eligibleDays,366);assert.equal(r.ledger.length,0);assert.match(estimateReport(r),/not a \$0 valuation/);assert.throws(()=>estimateCsv(r));}
 assert.equal(STATES.length,51);assert.equal(new Set(STATES.map(s=>s[0])).size,51);
 for(const [code]of STATES)assert.ok(getCompensationRule(code));
 for(const rule of Object.values(COMPENSATION_RULES))if(['annual','daily'].includes(rule.type)){assert.ok(rule.url.startsWith('https://'));assert.ok(rule.version);assert.ok(rule.citation);}
});
test('invalid dates, reversed ranges, future custody, missing assumption, and exclusions fail closed',()=>{
 assert.equal(utcDate('2026-02-30'),null);assert.equal(utcDate('2025-02-29'),null);assert.notEqual(utcDate('2024-02-29'),null);
 for(const patch of [{start:'2026-02-30'},{start:'2021-01-01',end:'2020-01-01'},{end:'2027-01-01'},{assumedEligible:false},{system:'other'},{claimState:''},{arrestDate:'2020-02-01'},{exclusions:[{start:'2019-01-01',end:'2020-01-02'}]},{exclusions:[{start:'2020-01-02',end:'2020-01-01'}]}])assert.equal(estimate(patch).ok,false,JSON.stringify(patch));
});
test('known postconviction, postindictment, and prison-start limits are not replaced with the arrest date',()=>{
 for(const state of ['MO','MS','MI']){
  assert.equal(estimate({claimState:state}).ok,false);
  assert.equal(estimate({claimState:state,qualifyingEventDate:'2020-02-01'}).ok,false);
  assert.equal(estimate({claimState:state,qualifyingEventDate:'2020-01-01'}).ok,true);
 }
 assert.equal(estimate({claimState:'MO',qualifyingEventDate:'2020-01-01',end:'2020-01-03'}).totalLow,358);
});
test('daily CSV and exported scenario preserve the assumptions, rule source, and unrounded accumulation',()=>{
 const r=estimate({system:'federal',start:'2020-01-01',end:'2020-01-04'}),csv=estimateCsv(r),report=estimateReport(r);
 assert.equal(csv.split('\r\n').length,4);assert.match(csv,/2020-01-03/);assert.match(csv,/136.612022/);
 assert.match(report,/conditional|CONDITIONAL/);assert.match(report,/28 U.S.C./);assert.match(report,/uscode.house.gov/);assert.match(report,/end date excluded/);assert.match(report,/not added together/);
 const original=JSON.stringify(input());estimateCompensation(input(),TODAY);assert.equal(JSON.stringify(input()),original);
});
