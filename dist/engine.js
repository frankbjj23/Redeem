// Deterministic text screening for a demonstration. This is not a legal decision engine.
import {EXTRA_FACTS,REFERENCES,TOPICS,searchableText,SCREENING_VERSION} from './screening-rules.js';
export {SCREENING_VERSION};
export const RULES = [
  {id:'disclosure',category:'Disclosure',title:'Disclosure language needs a closer look',priority:'Review first',pattern:/\b(?:not disclosed|not provided to (?:the )?defen[cs]e|withheld from (?:the )?defen[cs]e|undisclosed (?:witness|evidence|agreement)|first received (?:the )?(?:report|statement|evidence) (?:during|after) trial)\b/gi,explanation:'This wording may describe a disclosure gap. The excerpt alone does not establish what was disclosed, when it was disclosed, or whether it was legally material.',question:'Compare this passage with the complete discovery log, service dates, and defense receipt records. Ask counsel whether a disclosure issue warrants investigation.',missing:'Complete discovery log and defense receipt records'},
  {id:'procedure',category:'Procedure',title:'A possible procedure concern is mentioned',priority:'Follow up',pattern:/\b(?:without (?:defen[cs]e )?counsel present|denied (?:the )?(?:right to counsel|request for counsel)|no (?:search )?warrant was (?:obtained|issued)|objection was not ruled (?:on|upon)|jury was not instructed)\b/gi,explanation:'The passage contains language associated with a procedural concern. Exceptions, surrounding testimony, rulings, and the jurisdiction may change its significance.',question:'Read the complete hearing transcript and related order with a qualified lawyer. Identify the event, objection, ruling, and any applicable exception.',missing:'Complete hearing transcript and relevant court order'},
  {id:'representation',category:'Representation',title:'Counsel’s handling of evidence is questioned',priority:'Follow up',pattern:/\b(?:counsel (?:did not|failed to) (?:investigate|interview|call|object|file)|attorney (?:did not|failed to) (?:investigate|interview|call|object|file))\b/gi,explanation:'The passage raises a question about representation. A tactical choice, incomplete record, or lack of prejudice may explain it; the wording does not establish ineffective assistance.',question:'Gather counsel’s file and the relevant record. Ask a legal reviewer about strategy, performance, and whether the alleged omission could have affected the result.',missing:'Counsel’s file and relevant motion or investigation records'},
  {id:'witness',category:'Witness evidence',title:'A witness account or incentive needs verification',priority:'Review first',pattern:/\b(?:recanted (?:his |her |their )?(?:testimony|statement)|promised (?:a )?(?:reduced sentence|leniency|immunity)|could not identify (?:the )?(?:defendant|suspect)|inconsistent with (?:the )?(?:trial testimony|earlier statement))\b/gi,explanation:'This text may be relevant to witness reliability or incentives. Compare the original statement, trial testimony, and any agreements before drawing conclusions.',question:'Request the original witness statement, testimony, and any benefit agreement. Ask counsel whether the discrepancy or incentive was presented to the defense and jury.',missing:'Original statement, testimony, and any witness benefit agreement'},
];

RULES.push(...TOPICS);
export function screenDocuments(documents) {
  const flags=[];
  for (const doc of documents) {
    if (doc.sample || doc.status !== 'ready') continue;
    const pages=(doc.pages||[]).map(p=>({...p,search:searchableText(p.text)}));
    for (const rule of RULES) {
      const found=[];
      for (const page of pages) {
        for(const [pattern,kind] of [[rule.pattern,'text-cue'],[EXTRA_FACTS[rule.id],'text-cue'],[rule.referencePattern||REFERENCES[rule.id],'issue-mentioned']]) {
          if(!pattern)continue;
          const re=new RegExp(pattern.source,pattern.flags);
          for (const match of page.search.text.matchAll(re)) {
            const from=page.search.offsets[match.index],to=page.search.offsets[match.index+match[0].length-1]+1;
            if(found.some(c=>c.page===page.number&&c.offset===from))continue;
            const start=Math.max(0,from-140),end=Math.min(page.text.length,to+220);
            found.push({docId:doc.id,page:page.number,offset:from,quote:page.text.slice(start,end).trim(),match:page.text.slice(from,to),kind});
            if(found.length>=15)break;
          }
          if(found.length>=15)break;
        }
        if(found.length>=15)break;
      }
      const citations=found.sort((a,b)=>a.page-b.page||a.offset-b.offset).slice(0,5);
      if(citations.length) {
        const kind=citations.some(c=>c.kind==='text-cue')?'text-cue':'issue-mentioned';
        flags.push({id:`${doc.id}-${rule.id}`,title:kind==='issue-mentioned'?(rule.referenceTitle||`${rule.category} issues are discussed`):rule.title,category:rule.category,priority:rule.priority,explanation:kind==='issue-mentioned'?'This document discusses a legal issue. It may be an allegation, a rejected claim, or a reference to another case. This is not a newly detected error. Read the quoted context and the court’s ruling.':rule.explanation,question:rule.question,missing:rule.missing,citations,status:'Unreviewed',note:'',sample:false,ruleId:rule.id,kind,screeningVersion:SCREENING_VERSION});
      }
    }
  }
  return flags;
}

export function safeText(value) {
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

export const MAX_FILE_BYTES=20*1024*1024;
export function validateFile(file) {
  if(!/\.(pdf|docx|txt)$/i.test(file.name)) return 'Use a PDF, DOCX, or TXT file.';
  if(file.size>MAX_FILE_BYTES) return 'This file exceeds the 20 MB limit.';
  if(file.size===0) return 'This file is empty.';
  return null;
}

export function createReport(caseInfo,documents,flags,preparation={}) {
  return [
    'REDEEM — CASE REVIEW PACKET',
    `Case: ${caseInfo.name}`, `Case number: ${caseInfo.number || 'Not supplied'}`,`Jurisdiction: ${caseInfo.jurisdiction || 'Not supplied'}`,
    `Prepared: ${new Date().toISOString()}`,'',
    'PROTOTYPE — Not legal advice. This packet is an organizational aid. It does not determine that an error or misconduct occurred, evaluate deadlines, or guarantee detection. All sample findings and sample case records are fictional. Uploaded-file items identify selected text cues and legal issues discussed in the text. A discussed claim may be rejected or quoted from another case. This is not AI or a legal determination. Human legal review is required.','',
    'RECORD INVENTORY',...documents.map(d=>`- ${d.name} | ${d.sample?'Fictional sample':d.status} | ${d.pages?.length||0} ${d.locationType==='section'?'text sections':'pages'}${d.emptyPageCount?` | ${d.emptyPageCount} pages have little or no extractable text; OCR may be needed`:''}`),'',
    'POTENTIAL ISSUES',...(flags.length?flags.flatMap((f,i)=>[
      `${i+1}. ${f.title}`,`${f.category} | ${f.priority} | ${f.status} | ${f.origin==='ai'?'AI-GENERATED REVIEW LEAD — UNVERIFIED':f.sample?'FICTIONAL EXAMPLE':f.kind==='issue-mentioned'?'ISSUE DISCUSSED — NOT A NEW ERROR FINDING':'UNVERIFIED TEXT CUE'}`,f.explanation,
      ...f.citations.map(c=>{const d=documents.find(x=>x.id===c.docId);return `Source: ${d?.name||'Unavailable document'}, ${d?.locationType==='section'?'section':'page'} ${c.page}\nExcerpt: “${c.quote}”`;}),
      `Question for counsel: ${f.question}`,`Records to request: ${f.missing}`,`Authority / research lead: ${f.authorityCitation||'Not supplied or validated'}`,`Authority applicability notes: ${f.authorityNote||'Not assessed by counsel'}`,`Alternative explanations: ${(f.alternativeExplanations||[]).join('; ')||'Not recorded'}`,`Reviewer note: ${f.note||'None'}`,'',
    ]):['No phrases matched the limited screening rules. This does not establish that the case is free of errors.']),
    '', 'FREEDOM — COUNSEL-LED RELIEF PREPARATION',
    `Pathway to discuss: ${preparation.relief?.pathway||'Not assessed'}`,
    `Procedural history notes: ${preparation.relief?.posture||'None'}`,
    `Questions for counsel: ${preparation.relief?.questions||'None'}`,
    `User-recorded deadline check by counsel: ${preparation.relief?.deadlines?'Marked checked by user; not verified by REDEEM':'Not recorded'}`,
    '', 'RESTITUTION — RECOVERY PREPARATION',
    `User-entered case status: ${preparation.recovery?.posture||'Not supplied / unverified'}`,
    `Records of incarceration and harm: ${preparation.recovery?.records||'None'}`,
    `Questions for counsel: ${preparation.recovery?.questions||'None'}`,
    'No remedy, deadline, liability, compensation eligibility, or amount has been determined by REDEEM. Nothing has been filed or sent.',
  ].join('\n');
}
