import {safeText as esc} from './engine.js';
import {reviewProgress} from './review-progress.js';
import {screeningSummaryView} from './screening-view.js';
import {aiOverviewPanel} from './ai-review.js';

export function simpleShell({page, content, icon}) {
  const current = page === 'home' || page === 'overview';
  const nav = (id, label, active = false) => `<button data-action="navigate" data-page="${id}" ${active ? 'aria-current="page"' : ''}>${label}</button>`;
  return `<div class="simple-shell">
    <header class="simple-header"><div class="simple-header-inner">
      <button class="simple-brand" data-action="navigate" data-page="overview" aria-label="REDEEM — My case"><img src="./assets/redeem-identity.jpg" alt="REDEEM — Agentic Legal Intelligence" width="1280" height="640"></button>
      <nav class="simple-nav" aria-label="Main navigation">
        ${nav('overview', 'My case', current)}${nav('documents', 'Documents', page === 'documents')}
        <details class="tools-menu"><summary>Tools ${icon('down')}</summary><div class="tools-popover">
          ${nav('ai', 'AI review')}${nav('compensation', 'Compensation calculator')}
          ${nav('packet', 'Review packet')}
          <button data-action="checklist">Records checklist</button>
          ${nav('freedom', 'Notes for a lawyer')}
          ${nav('settings', 'Case options')}
          ${nav('sources', 'Public-law research')}
        </div></details>
      </nav>
    </div></header>
    <main class="simple-main ${current ? 'case-home' : 'secondary-page'}" id="main" tabindex="-1">
      ${!current ? '<button class="back-to-case" data-action="navigate" data-page="overview">Back to my case</button>' : ''}${content}
    </main>
    <footer class="simple-footer"><p>Truth discovered. Freedom restored. Justice reclaimed.</p><p>Demo only · Records stay in this tab. Use fictional or redacted files.</p><button data-action="help">About this demo</button></footer>
  </div>`;
}

function issueRow(f, icon, documents) {
  const label = f.status === 'Verified by reviewer' ? 'Marked verified' : f.status === 'Dismissed' ? 'Dismissed' : f.status === 'Needs more records' ? 'Needs records' : 'Review issue';
  return `<button class="finding simple-issue " data-action="finding" data-id="${esc(f.id)}">
    <span class="simple-issue-text"><span class="issue-category">${esc(f.category)}${f.origin==='ai'?' · AI review':!f.sample?' · '+(f.kind==='issue-mentioned'?'Issue discussed':'Text cue'):''}</span><span class="finding-title">${esc(f.title)}</span>${!f.sample&&documents.length>1?`<span class="issue-document-name">${esc(documents.find(d=>d.id===f.citations[0]?.docId)?.name||'Uploaded document')}</span>`:''}</span>
    <span class="issue-state">${label}</span>${icon('chevron')}
  </button>`;
}

export function simpleOverview({state, icon, btn}) {
  const p = reviewProgress(state.flags);
  const recentIds=state.uploadSummary?.documentIds||[];
  const displayedFlags=[...state.flags].sort((a,b)=>Number(b.origin==='ai')-Number(a.origin==='ai')||Number(recentIds.includes(b.citations[0]?.docId))-Number(recentIds.includes(a.citations[0]?.docId)));
  const hasDocs = state.documents.length > 0;
  const next = !hasDocs ? 'Add your first document to begin.' : !p.total ? 'Have a lawyer review the record, even if no phrases were flagged.' : p.remaining ? 'Open an issue below and check its sources.' : 'Download your packet to discuss with a lawyer.';
  const title = !hasDocs ? 'Start with the record.' : p.total && !p.remaining ? 'Your flagged issues are reviewed.' : 'One step closer to a clearer record.';
  return `${state.caseInfo.sample ? `<div class="sample-strip"><span>You’re viewing a fictional sample case.</span><button data-action="create-workspace">Start your own case ${icon('chevron')}</button></div>` : ''}
    <div class="simple-case-heading"><div><p class="eyebrow">Your case, one step at a time</p><h1>${esc(state.caseInfo.name)}</h1><p>${esc(state.caseInfo.jurisdiction || 'Jurisdiction not added')} ${state.caseInfo.number ? ' · ' + esc(state.caseInfo.number) : ''}</p></div><div class="case-heading-actions">${btn(icon('plus') + 'Add documents', 'upload', 'primary')}<button class="text-button" data-action="case-menu">Case details ${icon('down')}</button></div></div>
    ${screeningSummaryView(state,icon,btn)}
    <section class="review-hero" aria-labelledby="progress-title">
      <div class="progress-display"><h2 id="progress-title">Review progress</h2>
        <div class="progress-ring" style="--progress:${p.percentage}%" role="progressbar" aria-label="Flagged issues reviewed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.percentage}" aria-valuetext="${p.reviewed} of ${p.total} flagged issues reviewed" aria-describedby="progress-meaning"><div class="progress-ring-inner"><span class="progress-number">${p.percentage}<span>%</span></span><span class="progress-count">${p.reviewed} of ${p.total} issues reviewed</span></div></div>
      </div>
      <div class="review-hero-copy"><p class="hero-small-label">The next step is manageable.</p><h2>${title}</h2><p class="hero-description">Check each potential issue against its source. Bring your questions to a lawyer.</p>
        <div class="review-facts"><span><strong>${p.total}</strong> ${state.caseInfo.sample?'potential issues':'items to review'}</span><span><strong>${p.verified}</strong> marked verified</span></div>
        <p class="record-count">${state.documents.length} ${state.documents.length === 1 ? 'document' : 'documents'} added${state.caseInfo.sample ? ' · Fictional examples' : ''}</p>
      </div>
      <div class="progress-context"><p id="progress-meaning"><strong>Review completion, not the odds of overturning a conviction.</strong> REDEEM cannot predict a legal outcome.</p><details class="progress-explainer"><summary>How the percentage works ${icon('down')}</summary><p>Issues marked “Verified by reviewer” or “Dismissed” count as reviewed. “Needs more records” stays open. Reviewed issues ÷ all flagged issues × 100. New issues can lower the percentage. At 100%, only the flagged issue list is reviewed; the complete case still needs a lawyer. A flag is a question, not proof of an error.</p></details></div>
    </section>
    ${aiOverviewPanel(state,btn)}<div class="simple-next"><p><strong>Your next step:</strong> ${next}</p></div>
    <section class="simple-issues-section" aria-labelledby="issues-title"><div class="simple-section-heading"><div><h2 id="issues-title">${state.caseInfo.sample?'Potential issues':'Issues to check'} <span>${p.total}</span></h2><p>Open an item to see the source, public-law links, and review notes.</p></div></div>
      <div class="simple-issue-list">${p.total ? displayedFlags.slice(0, 5).map(f => issueRow(f, icon, state.documents)).join('') : `<div class="simple-empty">${icon('file')}<h3>${hasDocs ? 'No phrases flagged yet.' : 'Your review starts here.'}</h3><p>${hasDocs ? 'This demo checks a limited set of text phrases. No flags does not mean the case is free of errors.' : 'Add a readable PDF, Word document, or text file. Potential issues will appear here.'}</p></div>`}</div>
      ${p.total > 5 ? btn(`See all ${p.total} issues`, 'navigate', '', 'data-page="findings"') : ''}
      ${p.total ? `<p class="simple-screening-note">${state.caseInfo.sample ? 'These are curated, fictional examples.' : 'Text cues and issue discussions are starting points. A discussed claim may have been rejected or quoted from another case.'} A lawyer must assess their legal significance.</p>` : ''}
    </section>
    <section class="simple-share"><div>${icon('packet')}<h2>Keep the next conversation simple.</h2><p>Put the sources and your notes in one packet for a lawyer.</p></div>${btn(icon('download') + 'Download review packet', 'export')}</section>`;
}
