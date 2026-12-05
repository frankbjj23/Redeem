import {safeText as esc,RULES,SCREENING_VERSION} from './engine.js';
import {extractLegalCitations,lawForFinding} from './legal-sources.js';

export function documentCheckSummary(doc,flags) {
  const total=doc.pages?.length||0;
  const readable=(doc.pages||[]).filter(p=>p.text.trim().length>=30).length;
  const matches=flags.filter(f=>f.citations.some(c=>c.docId===doc.id));
  const checked=doc.status==='ready'&&doc.screening?.version===SCREENING_VERSION;
  return {total,readable,matches,checked,unreadable:doc.status!=='ready',partial:doc.status==='ready'&&readable<total};
}

export function documentResultMarkup(doc,flags,icon,btn) {
  const s=documentCheckSummary(doc,flags);
  const label=s.unreadable?'Text could not be checked':!s.checked?'Check this document':s.partial?'Some pages could not be checked':s.matches.length?`${s.matches.length} ${s.matches.length===1?'item':'items'} to review`:'Text checked — no matches';
  return `<div class="document-check-result ${s.unreadable?'check-incomplete':''}"><div>${icon(s.unreadable||s.partial?'info':'checkCircle')}<strong>${esc(doc.name)}</strong><p>${label}</p><small>${s.readable} of ${s.total} ${doc.locationType==='section'?'text sections':'pages'} have readable text${s.checked?' · '+RULES.length+' topic checks':''}</small></div>${btn(s.unreadable?'Reading help':'View results','document-results','','data-id="'+esc(doc.id)+'"')}</div>`;
}

export function screeningSummaryView(state,icon,btn) {
  const docs=state.documents.filter(d=>!d.sample);
  if(!docs.length&&!state.uploadSummary?.errors?.length)return '';
  const ids=state.uploadSummary?.documentIds||[];
  const recent=ids.length?docs.filter(d=>ids.includes(d.id)):state.uploadSummary?.errors?.length?[]:docs.slice(-1);
  return `<section class="screening-summary" aria-labelledby="screening-summary-title"><h2 id="screening-summary-title">Your document results</h2>${recent.map(d=>documentResultMarkup(d,state.flags,icon,btn)).join('')}${(state.uploadSummary?.errors||[]).map(e=>`<p class="check-error"><strong>${esc(e.name)}</strong>: ${esc(e.message)}</p>`).join('')}<p class="check-limit">Checks find selected text cues and legal issues discussed in readable text. They do not determine whether an error occurred.${recent.some(d=>d.status==='ready'&&!d.screening)?' Use “Check documents” to update older uploads.':''}</p>${recent.some(d=>d.status==='ready'&&d.screening?.version!==SCREENING_VERSION)?btn('Check documents','screen','primary'):''}</section>`;
}

export function citationLinksMarkup(documents) {
  const citations=extractLegalCitations(documents);
  return citations.length?`<section class="document-citations"><h3>Citations mentioned in this document</h3><p>Lookups from the document’s text. A citation may refer to another case, an outdated rule, or a rejected argument.</p><ul>${citations.map(c=>`<li><a href="${c.url}" target="_blank" rel="noopener noreferrer">${esc(c.label)}</a><span>${documents.find(d=>d.id===c.docId)?.locationType==='section'?'section':'page'} ${c.page}</span></li>`).join('')}</ul></section>`:'';
}

export function publicResearchReport(state) {
  const sections=state.flags.filter(f=>!f.sample).flatMap(f=>{
    const {sources,searchUrl}=lawForFinding(f,state.caseInfo.jurisdiction);
    return [f.title,...sources.map(s=>`${s.title}, ${s.citation}\n${s.url}\nQuestion: ${s.question}`),`Opinion search: ${searchUrl}`,''];
  });
  const citations=extractLegalCitations(state.documents);
  if(!sections.length&&!citations.length)return '';
  return '\n\nPUBLIC-LAW RESEARCH STARTING POINTS\nCurated topic links; not a case-specific authority determination or citator check. Check current treatment, jurisdiction, facts, and procedural posture.\n\n'+sections.join('\n')+'\nCITATIONS MENTIONED IN UPLOADED TEXT\n'+citations.map(c=>`${c.label}: ${c.url}`).join('\n');
}
