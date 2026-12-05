# REDEEM

**Agentic Legal Intelligence · Truth. Freedom. Restitution.**

**[Open the public REDEEM demo](https://frankbjj23.github.io/Redeem/)**

![REDEEM founding identity](dist/assets/redeem-identity.jpg)

A working product demonstration of a family-assisted legal case review workspace. Families can organize a record, inspect evidence-linked questions, prepare for counsel-led relief review, document recovery questions, and export a preparation packet.

The supplied strategy presentation is not included in the repository or hosted assets. The public demonstration contains fictional records and the supplied REDEEM brand artwork.

## Run

Requires Node.js 22+ and npm.

```sh
npm ci --omit=optional
npm run build
npm run check
npm test
python3 -m http.server 3000 --bind 0.0.0.0 --directory dist
```

Open `http://localhost:3000` on the same computer. Any static host can serve `dist/`. The public preview is published from the `gh-pages` branch through GitHub Pages. All asset references are relative so the app works under a repository URL.

## Try the complete flow

1. Open REDEEM directly to Marcus Bennett’s **fictional** case. The large tracker shows flagged-issue review completion. Open a potential issue and read its cited sources.
2. Save a note or change an issue’s review status. Marked verified and dismissed issues increase the completion percentage. This is not a probability of relief.
3. Choose **Start your own case** or open **Case details → Create a demo workspace**. Enter a name and conviction jurisdiction; extra case details are optional.
4. Download the fictional practice TXT file from **Documents → Document options**, then upload it. It triggers disclosure and witness-evidence text cues. Choose **View my results** to inspect that upload’s result, readable sections, and public-law starting points.
5. Upload a text-based PDF, DOCX, or TXT file. Inspect the extracted text and its references.
6. Expand an issue’s optional legal research notes if needed. **Tools → Notes for a lawyer** holds preparation notes; recovery notes and other supporting tools are under **Tools → Case options**.
7. Download the review packet as TXT or JSON. Reset the session in **Tools → Case options**.
8. Open **Tools → Public-law research** or use the guide inside any review item. Source links and citation lookups are included in the text packet.
9. Open **Tools → Compensation calculator** to choose the conviction jurisdiction, custody dates, and any excluded periods. Review a conditional base calculation, export its daily CSV, or save the source-linked scenario in the review packet.

## Implemented

- Private AI legal-record review implementation with explicit consent, cross-document reasoning, retrieved public-law excerpts, exact quotation checks, missing records, alternative explanations, and review-packet export. The protected backend is deployed; the owner approved the private service connection, but Vercel account setup is still required because its integration cannot create the credential. Live model review is not yet enabled or verified. The public demo links to the owner-private workspace. See [the AI architecture and deployment guide](docs/ai-review.md).

- Simple default case page with My case, Documents, and Tools navigation. The supplied logo and parchment, forest, and antique-gold identity are retained.
- Large, accessible flagged-issue review-completion tracker with a visible formula and separate potential/verified counts. It never estimates overturn odds or case strength.
- Short issue list and source-first review dialog. Optional research and context are collapsed. See [the design rationale and references](docs/simple-interface.md).
- Document search, case chronology, records checklist, preparation notes, and recovery notes remain available as supporting tools.
- Counsel-entered authority citations and applicability notes; no authority is automatically validated.
- Public-law topic guide with Cornell LII opinions and statutes, official U.S. Reports links, and CourtListener searches. The public demo supplies curated research starting points; the private AI backend adds limited source retrieval when activated. Neither provides a citator check. See [the source model and upload changes](docs/public-law-review.md).
- Conditional compensation estimator with federal/state selection, jurisdiction-specific source profiles, date validation, exclusions, modeled caps, daily CSV export, and saved scenarios. Formula coverage and limitations are documented in [the estimator guide](docs/compensation-estimator.md).
- Centered mobile text across the introduction, workspace, forms, findings, and calculator; desktop alignment is preserved.
- Browser-only family profile and supporter demonstrations. No real accounts or invitations.
- Local PDF text extraction using PDF.js; DOCX text extraction using Mammoth; TXT reading.
- PDF page references and honest numbered text-section references for DOCX/TXT.
- Ten transparent topic checks, with whitespace/line-wrap normalization and exact source attribution. Text cues and legal issues discussed in an opinion are labeled separately.
- Per-document results for readable text, no matches, partial extraction, and unreadable input. Uploaded results stay separate from fictional sample records.
- Automatic rechecking of saved extracted text after a screening update, with notes preserved and changed matches reset for review.
- Evidence quotes, questions for counsel, missing records, reviewer status, and notes.
- Text and structured JSON review packets.
- Session persistence and explicit data clearing.
- File type/size limits, duplicate detection, extraction failure handling, and OCR-needed handling.
- Source text escaped before rendering. No HTML from DOCX is rendered.

## What the sample does not do

This prototype is an organizational aid, not legal advice. It cannot pinpoint all errors, establish prosecutorial misconduct, predict whether a conviction will be overturned, or calculate filing deadlines. The public text checks remain rule-based. The private AI workspace is prepared to use a configured OpenAI model through Vercel AI Gateway after explicit consent, pending Vercel account setup and live verification; its output remains unverified and limited to the selected record. Curated sample findings are fictional; local uploaded-file flags are limited phrase matches. A flag is not proof, and no flag is not clearance. A reviewer’s “verified” status is not a court finding.

PDF scans need OCR elsewhere before upload. Word and text files have sections, not original page numbers. Text extraction can omit formatting, tables, handwriting, images, and other context. Uploaded files are limited to 20 MB each, 10 per batch, and 30 per workspace. PDFs are limited to 500 pages, individual extracted text to 3 million characters, and uploaded session text to 1.7 million characters to reduce browser storage pressure.

## Privacy model

Use only fictional or redacted documents in this demo. Source file bytes are read in the browser and discarded after text extraction. Extracted text, case details, notes, and demo profiles are stored in this tab’s `sessionStorage`; browser session restoration may retain them. Workspace settings explicitly clear prior case data. Exports can contain case details and source excerpts.

The AI workspace uses Sites authentication and a server-only model endpoint. Selected extracted text is sent for AI review only after consent. There is no persistent backend case upload, analytics, invitation service, production encrypted case vault, audit log, or family role-based access enforcement. Demo roles do not grant access to anyone. Hosting access protection is separate from the future app’s account system.

## Source map

- `dist/app.js`: interface, profile flow, file reading, notes, exports, session state.
- `dist/engine.js` and `dist/screening-rules.js`: topic rules, normalization, verbatim attribution, file validation, and report formatting.
- `dist/screening-view.js` and `dist/screening.css`: per-document results and public-law packet references.
- `dist/legal-sources.js`: curated primary authorities, legal citation lookups, and topic searches.
- `dist/review-scope.js`: isolation of uploaded records from the sample.
- `dist/ai-review.js` and `dist/ai-review.css`: consent, private-workspace handoff, streamed AI results, and export.
- `server/`, `api/review.js`: bounded AI review, public-source retrieval, output validation, and server authentication.
- `worker/private-site.js`: authenticated private Site proxy and public asset delivery.
- `tests/screening.test.mjs` and `tests/recheck.test.mjs`: coverage, research mappings, result states, sample separation, and saved-upload migration.
- `dist/sample.js`: fictional records, exact citations, curated sample findings.
- `dist/styles.css`: responsive UI and print styles.
- `dist/redeem.css`: REDEEM visual identity.
- `dist/simple-view.js` and `dist/simple.css`: simple case home, navigation, and responsive layout.
- `dist/review-progress.js`: flagged-issue queue completion, with no legal prediction.
- `tests/progress.test.mjs`: progress boundaries, statuses, new issues, and empty queues.
- `dist/strategy.js`: relief preparation, recovery planning, and source directory.
- `dist/compensation-rules.js`: versioned jurisdiction profiles with source links, rate types, caps, and explicit coverage limits.
- `dist/compensation.js`: UTC day counting, exclusion handling, conditional base calculations, and exports.
- `dist/compensation-view.js` and `dist/compensation.css`: estimator interface and requested mobile alignment.
- `scripts/build.mjs`: vendors PDF.js and Mammoth from locked npm dependencies.
- `tests/engine.test.mjs`: source attribution, exclusion of unreadable/sample records, input validation, escaping, and export labeling.
- `tests/ui.test.mjs`: DOM integration checks of the workspace, TXT upload, notes, sources, screening, exports, and data clearing. These are not visual or real-browser tests.
- `docs/production-plan.md`: proposed implementation for a real service.

The GitHub Pages branch contains only the static app distribution. The repository does not contain private deployment credentials or the confidential strategy deck.

## Publishing

GitHub Pages serves the root of `gh-pages`. The verification workflow checks `main` with a clean install, syntax checks, tests, and a build. After a validated change, publish the contents of `dist/` to `gh-pages` and preserve `.nojekyll`; GitHub handles the branch deployment. The two branches are intentionally separate: source on `main`, public distribution on `gh-pages`.

## Credits

REDEEM name and artwork supplied by the project owner. PDF.js (Apache-2.0) and Mammoth (BSD-2-Clause) are vendored by the build script. Their notices are included in `dist/vendor/`. The interface uses DM Sans and Source Serif 4, with font licenses included. No real case records or people are used in the example.
