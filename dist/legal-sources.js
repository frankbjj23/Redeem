import {safeText as esc} from './engine.js';
import {searchableText} from './screening-rules.js';

export const SOURCES_CHECKED = '2026-12-05';
export const PUBLIC_LAW = {
  brady:{title:'Brady v. Maryland',citation:'373 U.S. 83 (1963)',url:'https://www.law.cornell.edu/supremecourt/text/373/83',question:'Ask whether the evidence was favorable, suppressed, and material. Timing, the full record, later controlling law, and procedural posture matter.'},
  giglio:{title:'Giglio v. United States',citation:'405 U.S. 150 (1972)',url:'https://www.law.cornell.edu/supremecourt/text/405/150',officialUrl:'https://www.govinfo.gov/app/details/USREPORTS-405/USREPORTS-405-150',question:'For witness-benefit questions, examine any promise or agreement, disclosure to the defense, credibility, and materiality.'},
  strickland:{title:'Strickland v. Washington',citation:'466 U.S. 668 (1984)',url:'https://www.law.cornell.edu/supremecourt/text/466/668',officialUrl:'https://www.govinfo.gov/app/details/USREPORTS-466/USREPORTS-466-668',question:'Ask counsel to assess both performance and prejudice, including strategy and the complete record. An unfavorable result alone is not the test.'},
  napue:{title:'Napue v. Illinois',citation:'360 U.S. 264 (1959)',url:'https://www.law.cornell.edu/supremecourt/text/360/264',officialUrl:'https://www.govinfo.gov/app/details/USREPORTS-360/USREPORTS-360-264',question:'For false-testimony questions, examine what was false, what the prosecution knew, correction of the testimony, and its possible effect on the judgment.'},
  sixth:{title:'Sixth Amendment',citation:'U.S. Constitution',url:'https://www.law.cornell.edu/constitution/sixth_amendment',question:'Identify the particular right, when it applied, the objection and ruling, and the governing procedural standard. Different rights require different analyses.'},
  fourth:{title:'Fourth Amendment',citation:'U.S. Constitution',url:'https://www.law.cornell.edu/constitution/fourth_amendment',question:'For searches and seizures, check the warrant, scope, consent, applicable exceptions, and the suppression ruling.'},
  miranda:{title:'Miranda v. Arizona',citation:'384 U.S. 436 (1966)',url:'https://www.law.cornell.edu/supremecourt/text/384/436',question:'For questioning concerns, establish custody, interrogation, warnings, invocation, waiver, and any exception. This case does not govern every police encounter.'},
  batson:{title:'Batson v. Kentucky',citation:'476 U.S. 79 (1986)',url:'https://www.law.cornell.edu/supremecourt/text/476/79',question:'For race-based peremptory-strike concerns, inspect the full selection record, explanations, comparisons, and findings. A challenge is not proof of discrimination.'},
  boykin:{title:'Boykin v. Alabama',citation:'395 U.S. 238 (1969)',url:'https://www.law.cornell.edu/supremecourt/text/395/238',question:'For a plea-validity question, review the actual colloquy and waiver record. Counsel must assess the particular claim and governing law.'},
  barker:{title:'Barker v. Wingo',citation:'407 U.S. 514 (1972)',url:'https://www.law.cornell.edu/supremecourt/text/407/514',question:'Constitutional speedy-trial review considers the length and reason for delay, assertion of the right, and prejudice. Statutory rules are a separate inquiry.'},
  rule35:{title:'Federal Rule of Criminal Procedure 35',citation:'Federal criminal cases only',url:'https://www.law.cornell.edu/rules/frcrmp/rule_35',federalOnly:true,question:'A limited federal sentence-correction rule with strict conditions and deadlines. It is not a general remedy for every sentencing claim. Have counsel check the correct procedure immediately.'},
};
const TOPIC_SOURCES={disclosure:['brady','giglio'],procedure:['sixth'],representation:['strickland'],witness:['giglio','napue'],prosecution:['napue'],search:['fourth','miranda'],jury:['batson'],plea:['boykin'],speedy:['sixth','barker'],sentence:['rule35']};
const SEARCH_TERMS={disclosure:'"Brady" "materiality"',procedure:'"right to counsel" "due process"',representation:'"ineffective assistance of counsel"',witness:'"witness credibility" "identification"',prosecution:'"prosecutorial misconduct"',search:'"search and seizure" "Miranda"',jury:'"Batson"',plea:'"involuntary plea"',speedy:'"speedy trial"',sentence:'"sentencing error"'};
export function lawForFinding(finding,jurisdiction='') {
  const id=finding.ruleId||({Disclosure:'disclosure',Representation:'representation','Witness evidence':'witness',Procedure:'procedure'})[finding.category];
  const federal=/\bfederal\b/i.test(jurisdiction);
  return {sources:(TOPIC_SOURCES[id]||[]).map(key=>PUBLIC_LAW[key]).filter(s=>!s.federalOnly||federal),searchUrl:topicSearchUrl(id)};
}
export function topicSearchUrl(id){return 'https://www.courtlistener.com/?type=o&q='+encodeURIComponent(SEARCH_TERMS[id]||'"criminal procedure"');}

export function extractLegalCitations(documents) {
  const result=[],seen=new Set();
  const add=(label,url,doc,page)=>{if(seen.has(label)||result.length>=12)return;seen.add(label);result.push({label,url,docId:doc.id,page:page.number});};
  for(const doc of documents){if(doc.sample||doc.status!=='ready')continue;for(const page of doc.pages||[]){
    const {text}=searchableText(page.text);
    for(const m of text.matchAll(/\b(\d{1,2})\s+U\.?\s*S\.?\s*C\.?(?:\s*A\.?)?\s*(?:§{1,2}\s*)?(\d+[a-z]?)\b/gi))add(`${m[1]} U.S.C. § ${m[2]}`,'https://www.law.cornell.edu/uscode/text/'+m[1]+'/'+m[2],doc,page);
    for(const m of text.matchAll(/\b(\d{1,3})\s+U\.?\s*S\.?\s+(\d{1,4})\b/g)){
      const label=`${m[1]} U.S. ${m[2]}`,known=Object.values(PUBLIC_LAW).find(s=>s.citation.startsWith(label+' '));
      add(label,known?.url||'https://www.courtlistener.com/?type=o&q='+encodeURIComponent('"'+label+'"'),doc,page);
    }
  }}
  return result;
}

export function lawGuideMarkup(finding,jurisdiction='') {
  const {sources,searchUrl}=lawForFinding(finding,jurisdiction);
  return `<section class="law-guide"><h3>Public law to review</h3><p class="law-guide-intro">Research starting points, linked by topic. A lawyer must verify jurisdiction, later treatment, procedural barriers, and whether a source applies.</p>${sources.map(s=>`<article class="law-source"><a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a><span>${esc(s.citation)} · Cornell LII</span><p>${esc(s.question)}</p>${s.officialUrl?`<a class="official-copy" href="${s.officialUrl}" target="_blank" rel="noopener noreferrer">Official U.S. Reports copy</a>`:''}</article>`).join('')}${!sources.length?'<p>Start with the law and correction procedure for the convicting jurisdiction. This guide has not selected a state-specific authority.</p>':''}<a class="law-search" href="${searchUrl}" target="_blank" rel="noopener noreferrer">Search related opinions on CourtListener</a><p class="law-date">Source links checked ${SOURCES_CHECKED}. This is a curated guide; live research results are opened on the source website. No citator check or case-specific legal conclusion is supplied.</p></section>`;
}
