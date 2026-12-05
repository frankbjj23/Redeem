# Upload checks and public legal research

The December 5, 2026 update addresses uploaded documents producing no visible findings. The old engine recognized four narrow phrase groups, required literal spacing, and displayed sample findings ahead of uploaded results. It did not perform legal analysis or search legal databases.

## Current behavior

- Text is extracted locally from PDF, DOCX, and TXT files. Each upload now reports its own extracted page/section count and check outcome. A no-text file is explicitly unprocessed, with OCR guidance. The browser does not perform OCR.
- The engine normalizes spacing, PDF line wraps, soft hyphens, common ligatures, and split words for matching. An offset map retains exact, unmodified source quotes and page/section references.
- Ten rule groups cover disclosure, procedure, representation, witness evidence, prosecutorial conduct, searches/questioning, jury selection, pleas, trial timing, and sentencing. This remains deterministic text screening, not an AI legal-review service.
- A factual text cue and a legal issue discussed in an opinion are labeled differently. A reference to a denied claim or to another case is not presented as a newly discovered error. No claim is automatically verified.
- Uploaded documents and review items take precedence over the preserved sample. Sample names, documents, findings, and chronology do not enter the active uploaded review or its exported packet. Removing the last upload leaves an empty uploaded review, rather than restoring sample findings into its results.
- Existing extracted text is automatically rechecked when the screening version changes. Notes survive; a changed set of source excerpts resets the item to Unreviewed. Original file bytes are still not stored, so unreadable older files require a searchable replacement.
- Each matched topic has public-law research links. Known U.S. Supreme Court citations and U.S. Code sections in uploaded text receive source/search lookups. These are not confirmations that a citation is correct, current, binding, or applicable.
- Public-law references and research questions are included in the downloaded text packet. Federal sentence-correction Rule 35 is shown only when the case jurisdiction explicitly identifies a federal case.

## Online source model

The guide is a curated set of links and concise research questions, checked December 5, 2026. It does not automatically fetch live search results, run a citator, select all governing law, compare the complete record to legal standards, or adjudicate an error. CourtListener searches open on CourtListener. Searches use fixed legal topic terms or numeric legal citations; case names and document excerpts are not added to search URLs. Opening an external link is a user action.

Sources are public copies of primary authorities and official U.S. Reports records where linked. Cornell LII is the publisher of its public copies, not a partner or a connected legal-analysis API. Later decisions, historical statutory versions, state-specific rules, procedural posture, materiality, prejudice, preservation, and deadlines require independent legal review.

References checked:

- [Brady v. Maryland, 373 U.S. 83 (1963)](https://www.law.cornell.edu/supremecourt/text/373/83)
- [Giglio v. United States, 405 U.S. 150 (1972)](https://www.law.cornell.edu/supremecourt/text/405/150)
- [Strickland v. Washington, 466 U.S. 668 (1984)](https://www.law.cornell.edu/supremecourt/text/466/668)
- [Napue v. Illinois, 360 U.S. 264 (1959)](https://www.law.cornell.edu/supremecourt/text/360/264) and [official U.S. Reports record](https://www.govinfo.gov/app/details/USREPORTS-360/USREPORTS-360-264)
- [Fourth Amendment](https://www.law.cornell.edu/constitution/fourth_amendment) and [Sixth Amendment](https://www.law.cornell.edu/constitution/sixth_amendment)
- [Miranda v. Arizona, 384 U.S. 436 (1966)](https://www.law.cornell.edu/supremecourt/text/384/436)
- [Batson v. Kentucky, 476 U.S. 79 (1986)](https://www.law.cornell.edu/supremecourt/text/476/79)
- [Boykin v. Alabama, 395 U.S. 238 (1969)](https://www.law.cornell.edu/supremecourt/text/395/238)
- [Barker v. Wingo, 407 U.S. 514 (1972)](https://www.law.cornell.edu/supremecourt/text/407/514)
- [Federal Criminal Rule 35](https://www.law.cornell.edu/rules/frcrmp/rule_35)
- [CourtListener search documentation](https://wiki.free.law/c/courtlistener/help/search/advanced-search-and-query-techniques)

## Validation and limits

Tests exercise spacing and source attribution, issue-discussion labels, no-match and unreadable outcomes, topic mappings, federal/state separation, citation URLs, sample isolation, saved-text migration, note preservation, upload results, and the research-topic selector. The browser flow is tested using the small fictional PDF and DOCX in `tests/fixtures/`, plus a PDF without extractable text. These contain no real legal records. The fixture is a reading-pipeline test, not evidence of legal accuracy or recall on real cases.

The user's original uploaded court document is stored only in their browser tab and is not available to this development environment. Its particular content and any missed issue have not been examined. No claim of case-specific detection accuracy is made.
