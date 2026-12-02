import {getCompensationRule,RULES_REVIEWED,RULES_VERSION} from './compensation-rules.js';

const DAY=86400000;
export function utcDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const [y,m,d]=value.split('-').map(Number);
 if(y<1900||y>2199)return null;
 const ms=Date.UTC(y,m-1,d),date=new Date(ms);
 return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d?ms:null;
}
const iso=ms=>new Date(ms).toISOString().slice(0,10);
function anniversary(start,years){const date=new Date(start),y=date.getUTCFullYear()+years,m=date.getUTCMonth(),day=date.getUTCDate(),last=new Date(Date.UTC(y,m+1,0)).getUTCDate();return Date.UTC(y,m,Math.min(day,last));}
const cents=n=>Math.round((n+Number.EPSILON)*100)/100;
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
export function validateEstimate(input,today=new Date().toISOString().slice(0,10)){
 const errors=[],rule=getCompensationRule(input.system==='federal'?'FED':input.claimState);
 if(!['federal','state'].includes(input.system))errors.push('Choose whether the conviction is federal or state / D.C.');
 if(!rule)errors.push('Choose the jurisdiction responsible for the state / D.C. conviction.');
 const start=utcDate(input.start),end=utcDate(input.end),now=utcDate(today);
 if(start===null)errors.push('Enter a valid custody start date (1900 or later).');
 if(end===null)errors.push('Enter a valid release or as-of date.');
 if(now!==null&&end!==null&&end>now)errors.push('Use a release or as-of date on or before today; future custody is not projected.');
 const finish=end===null?null:end+(input.includeEnd?DAY:0);
 if(start!==null&&finish!==null&&finish<=start)errors.push('The selected dates must include at least one day. Select “include end date” for a one-day period.');
 if(start!==null&&finish!==null&&(finish-start)/DAY>50000)errors.push('Use a custody period of 50,000 days or fewer.');
 if(input.arrestDate&&utcDate(input.arrestDate)===null)errors.push('The optional arrest date must be a valid date.');
 if(input.arrestDate&&start!==null&&utcDate(input.arrestDate)>start)errors.push('Check the dates: the custody period starts before the arrest date entered for this case.');
 if(!input.assumedEligible)errors.push('Confirm that this is a conditional what-if scenario for a custody period that counsel must verify.');
 if(rule?.startEventLabel){const event=utcDate(input.qualifyingEventDate);if(event===null)errors.push(`Enter ${rule.startEventLabel.toLowerCase()} to apply this profile.`);else if(start!==null&&start<event)errors.push(`The custody start cannot precede ${rule.startEventLabel.toLowerCase()} for this profile.`);}
 if(!Array.isArray(input.exclusions||[]))errors.push('The excluded custody periods are invalid.');
 else if((input.exclusions||[]).length>10)errors.push('Use at most 10 excluded periods.');
 else for(const [i,period]of (input.exclusions||[]).entries()){
  const a=utcDate(period.start),b=utcDate(period.end);
  if(a===null||b===null||b<=a)errors.push(`Excluded period ${i+1}: enter a valid start date and a later exclusive end date.`);
  else if(start!==null&&finish!==null&&(a<start||b>finish))errors.push(`Excluded period ${i+1} must fall within the selected custody period.`);
 }
 if(rule?.validFrom){const filing=utcDate(input.filingDate);if(filing===null)errors.push('Enter the petition filing date used for Oregon’s adjusted rate.');else if(filing<utcDate(rule.validFrom)||filing>=utcDate(rule.validUntil))errors.push('The loaded Oregon rate only covers petitions filed July 1, 2026 through June 30, 2027. No estimate is available for another filing date.');}
 return errors;
}

export function estimateCompensation(input,today=new Date().toISOString().slice(0,10)){
 const errors=validateEstimate(input,today),code=input.system==='federal'?'FED':input.claimState,rule=getCompensationRule(code);
 if(errors.length)return {ok:false,errors,rule};
 const start=utcDate(input.start),finish=utcDate(input.end)+(input.includeEnd?DAY:0),totalDays=(finish-start)/DAY;
 const excluded=new Set();
 for(const p of input.exclusions||[])for(let d=utcDate(p.start);d<utcDate(p.end);d+=DAY)excluded.add(d);
 const eligibleDays=totalDays-excluded.size,automatic=['daily','annual'].includes(rule.type);
 const result={ok:true,code,rule,automatic,input:structuredClone(input),totalDays,excludedDays:excluded.size,eligibleDays,reviewed:RULES_REVIEWED,version:RULES_VERSION,asOf:today,ledger:[],annualBreakdown:[],grossLow:null,grossHigh:null,totalLow:null,totalHigh:null,capApplied:false};
 if(!automatic)return result;
 const rateLow=input.deathSentence&&rule.deathAnnual?rule.deathAnnual:rule.annual;
 const rateHigh=rule.annualHigh||rateLow;
 result.rateLow=rule.type==='daily'?rule.daily:rateLow;
 result.rateHigh=rule.type==='daily'?rule.daily:rateHigh;
 let cumulativeLow=0,cumulativeHigh=0;
 const years=new Map();
 for(let segment=0,segmentStart=start;segmentStart<finish;segment++){
  const segmentEnd=anniversary(start,segment+1),actualEnd=Math.min(segmentEnd,finish);
  let qualifying=0;for(let d=segmentStart;d<actualEnd;d+=DAY)if(!excluded.has(d))qualifying++;
  const complete=actualEnd===segmentEnd&&qualifying===(segmentEnd-segmentStart)/DAY;
  const denominator=rule.basis==='days365'?365:rule.basis==='anniversary-partial365'&&!complete?365:(segmentEnd-segmentStart)/DAY;
  const dailyLow=rule.type==='daily'?rule.daily:rateLow/denominator,dailyHigh=rule.type==='daily'?rule.daily:rateHigh/denominator;
  for(let d=segmentStart;d<actualEnd;d+=DAY){
   const isExcluded=excluded.has(d),low=isExcluded?0:dailyLow,high=isExcluded?0:dailyHigh;
   cumulativeLow+=low;cumulativeHigh+=high;
   const year=new Date(d).getUTCFullYear();if(!years.has(year))years.set(year,{year,days:0,excluded:0,low:0,high:0});const annual=years.get(year);annual.days++;annual.excluded+=isExcluded?1:0;annual.low+=low;annual.high+=high;
   result.ledger.push({date:iso(d),excluded:isExcluded,rateLow:dailyLow,rateHigh:dailyHigh,amountLow:low,amountHigh:high,cumulativeLow,cumulativeHigh,cappedLow:Math.min(cumulativeLow,rule.cap??Infinity),cappedHigh:Math.min(cumulativeHigh,rule.cap??Infinity)});
  }
  segmentStart=segmentEnd;
 }
 result.grossLow=cents(cumulativeLow);result.grossHigh=cents(cumulativeHigh);
 result.totalLow=cents(Math.min(cumulativeLow,rule.cap??Infinity));result.totalHigh=cents(Math.min(cumulativeHigh,rule.cap??Infinity));
 result.capApplied=rule.cap!==undefined&&result.grossHigh>rule.cap;
 result.annualBreakdown=[...years.values()].map(y=>({...y,low:cents(y.low),high:cents(y.high)}));
 result.method=rule.type==='daily'?'Statutory daily amount × selected qualifying days.':rule.basis==='days365'?'Statutory 365-day convention: annual amount ÷ 365 for each selected qualifying day.':rule.basis==='anniversary-partial365'?'Complete custody-anniversary years use the annual amount; partial/excluded segments use annual amount ÷ 365. Counsel must verify the legal treatment of the selected periods.':'Planning proration: each custody-anniversary year is divided into its actual 365 or 366 days. Partial years and exclusions use those daily shares. This is not a statutory daily rate; counsel must verify the required legal proration.';
 return result;
}

const csvCell=v=>`"${String(v).replaceAll('"','""')}"`;
export function estimateCsv(result){
 if(!result?.ok||!result.automatic)throw new Error('A calculated scenario is required.');
 return [['Date','Excluded','Daily component low (USD)','Daily component high (USD)','Running base low before cap (USD)','Running base high before cap (USD)','Running base low after cap (USD)','Running base high after cap (USD)'],...result.ledger.map(d=>[d.date,d.excluded?'yes':'no',d.amountLow.toFixed(6),d.amountHigh.toFixed(6),d.cumulativeLow.toFixed(2),d.cumulativeHigh.toFixed(2),d.cappedLow.toFixed(2),d.cappedHigh.toFixed(2)])].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
export function estimateReport(result){
 if(!result?.ok)throw new Error('A valid scenario is required.');
 return ['REDEEM — CONDITIONAL COMPENSATION SCENARIO','Not an award, entitlement, settlement prediction, or finding of innocence.',
 `Calculation date: ${result.asOf}`,`Rule snapshot: ${result.version}`,`Convicting jurisdiction: ${result.rule.name}`,`Custody facility state (informational only): ${result.input.facilityState||'Not supplied'}`,
 `Arrest date (informational only): ${result.input.arrestDate||'Not supplied'}`,...(result.rule.startEventLabel?[`${result.rule.startEventLabel}: ${result.input.qualifyingEventDate}`]:[]),`Custody period: ${result.input.start} through ${result.input.end}; end date ${result.input.includeEnd?'included':'excluded'}`,`Calendar days: ${result.totalDays}`,`Excluded days (overlaps counted once): ${result.excludedDays}`,`Selected potentially compensable days: ${result.eligibleDays}`,
 result.automatic?`Conditional base ${result.rule.kind==='ceiling'?'ceiling':result.rule.kind==='minimum'?'minimum component':'estimate'}: ${money(result.totalLow)}${result.totalHigh!==result.totalLow?' to '+money(result.totalHigh):''}`:'No automatic dollar estimate: legal review or a validated formula is required. This is not a $0 valuation.',
 result.method||'',`Rule: ${result.rule.citation}`,`Source: ${result.rule.url||'No verified source loaded'}`,`Source version: ${result.rule.version}`,`Source retrieval/review date: ${result.rule.reviewed||'Not reviewed'}`,`Rate or calculation note: ${result.rule.note}`,`Excluded from this estimate: ${result.rule.excludes}`,
 'Gross base component only. Other damages, benefits, offsets, payments already received, funding limits, taxes, and legal fees may change what is recoverable or received. Federal and state amounts are not added together. An overturned conviction alone does not establish eligibility.',
 ].filter(Boolean).join('\n');
}
