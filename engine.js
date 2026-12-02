// Deterministic text screening for a demonstration. This is not a legal decision engine.
export const RULES = [
  {id:'disclosure',category:'Disclosure',title:'Disclosure language needs a closer look',priority:'Review first',pattern:/\b(?:not disclosed|not provided to (?:the )?defen[cs]e|withheld from (?:the )?defen[cs]e|undisclosed (?:witness|evidence|agreement)|first received (?:the )?(?:report|statement|evidence) (?:during|after) trial)\b/gi,explanation:'This wording may describe a disclosure gap. The excerpt alone does not establish what was disclosed, when it was disclosed, or whether it was legally material.',question:'Compare this passage with the complete discovery log, service dates, and defense receipt records. Ask counsel whether a disclosure issue warrants investigation.',missing:'Complete discovery log and defense receipt records'},
  {id:'procedure',category:'Procedure',title:'A possible procedure concern is mentioned',priority:'Follow up',pattern:/\b(?:without (?:defen[cs]e )?counsel present|denied (?:the )?(?:right to counsel|request for counsel)|no (?:search )?warrant was (?:obtained|issued)|objection was not ruled (?:on|upon)|jury was not instructed)\b/gi,explanation:'The passage contains language associated with a procedural concern. Exceptions, surrounding testimony, rulings, and the jurisdiction may change its significance.',question:'Read the complete hearing transcript and related order with a qualified lawyer. Identify the event, objection, ruling, and any applicable exception.',missing:'Complete hearing transcript and relevant court order'},
  {id:'representation',category:'Representation',title:'Counsel’s handling of evidence is questioned',priority:'Follow up',pattern:/\b(?:counsel (?:did not|failed to) (?:investigate|interview|call|object|file)|attorney (?:did not|failed to) (?:investigate|interview|call|object|file))\b/gi,explanation:'The passage raises a question about representation. A tactical choice, incomplete record, or lack of prejudice may explain it; the wording does not establish ineffective assistance.',question:'Gather counsel’s file and the relevant record. Ask a legal reviewer about strategy, performance, and whether the alleged omission could have affected the result.',missing:'Counsel’s file and relevant motion or investigation records'},
  {id:'witness',category:'Witness evidence',title:'A witness account or incentive needs verification',priority:'Review first',pattern:/\b(?:recanted (?:his |her |their )?(?:testimony|statement)|promised (?:a )?(?:reduced sentence|leniency|immunity)|could not identify (?:the )?(?:defendant|suspect)|inconsistent with (?:the )?(?:trial testimony|earlier statement))\b/gi,explanation:'This text may be relevant to witness reliability or incentives. Compare the original statement, trial testimony, and any agreements before drawing conclusions.',question:'Request the original witness statement, testimony, and any benefit agreement. Ask counsel whether the discrepancy or incentive was presented to the defense and jury.',missing:'Original statement, testimony, and any witness benefit agreement'},
];

export function screenDocuments(documents) {
  const flags=[];
  for (const doc of documents) {
    if (doc.sample || doc.status !== 'ready') continue;
    for (const rule of RULES) {
      const citations=[];
      for (const page of doc.pages || []) {
        const re=new RegExp(rule.pattern.source,rule.pattern.flags);
        for (const match of page.text.matchAll(re)) {
          const start=Math.max(0,match.index-140),end=Math.min(page.text.length,match.index+match[0].length+220);
          citations.push({docId:doc.id,page:page.number,quote:page.text.slice(start,end).trim(),match:match[0]});
          if(citations.length>=5) break;
        }
        if(citations.length>=5) break;
      }
      if(citations.length) flags.push({id:`${doc.id}-${rule.id}`,title:rule.title,category:rule.category,priority:rule.priority,explanation:rule.explanation,question:rule.question,missing:rule.missing,citations,status:'Unreviewed',note:'',sample:false,ruleId:rule.id});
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
    'PROTOTYPE — Not legal advice. This packet is an organizational aid. It does not determine that an error or misconduct occurred, evaluate deadlines, or guarantee detection. All sample findings and sample case records are fictional. Uploaded-file flags use limited phrase matching, not AI or legal analysis. Human legal review is required.','',
    'RECORD INVENTORY',...documents.map(d=>`- ${d.name} | ${d.sample?'Fictional sample':d.status} | ${d.pages?.length||0} ${d.locationType==='section'?'text sections':'pages'}${d.emptyPageCount?` | ${d.emptyPageCount} pages have little or no extractable text; OCR may be needed`:''}`),'',
    'POTENTIAL ISSUES',...(flags.length?flags.flatMap((f,i)=>[
      `${i+1}. ${f.title}`,`${f.category} | ${f.priority} | ${f.status} | ${f.sample?'FICTIONAL EXAMPLE':'UNVERIFIED TEXT CUE'}`,f.explanation,
      ...f.citations.map(c=>{const d=documents.find(x=>x.id===c.docId);return `Source: ${d?.name||'Unavailable document'}, ${d?.locationType==='section'?'section':'page'} ${c.page}\nExcerpt: “${c.quote}”`;}),
      `Question for counsel: ${f.question}`,`Records to request: ${f.missing}`,`Authority / research lead: ${f.authorityCitation||'Not supplied or validated'}`,`Authority applicability notes: ${f.authorityNote||'Not assessed by counsel'}`,`Reviewer note: ${f.note||'None'}`,'',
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
