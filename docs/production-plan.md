# From sample to a real case-review service

## Product flow

A supporter creates an authenticated account and verifies their relationship and authority to assist. A person’s case is created with jurisdiction and procedural posture. The case owner authorizes supporters or reviewers with explicit scoped permissions. Records enter a private upload and extraction pipeline. The reviewer sees source-linked potential issues, contradictory evidence, missing context, and uncertainty. A qualified legal reviewer checks the result before any legal conclusion or filing.

The service should promise help organizing and screening a record, not that it will find every error or prove misconduct.

## Suggested architecture

- Web application: this interface can evolve into a component-based frontend with accessible forms and server-backed state.
- API: authenticated service with case membership checked on every read, write, download, and job request.
- Database: users, cases, memberships, documents, document pages, extraction jobs, review runs, findings, citations, reviewer notes, consent records, and audit events.
- File storage: private encrypted object storage with short-lived download URLs, file validation, malware scanning, checksums, retention controls, and access logging.
- Extraction workers: PDF text and OCR with page-image references; DOCX extraction retaining structural provenance; explicit per-page extraction coverage and failure states.
- Review jobs: retrieval grounded in the case record and jurisdiction-specific legal sources. Every observation must cite exact document/page spans, distinguish allegation from evidence, explain missing context, and show the review version.
- Reviewer workflow: separate evidence verification, legal significance, and possible next questions. Preserve dismissals and notes across reruns without silently overwriting them.

## Data model

`Case` owns `Membership`, `Document`, `ReviewRun`, `TimelineEvent`, and `RecordRequest`. A `Document` has immutable versions and page-level text/spans. A `Finding` belongs to a review run and references one or more `Citation` records tied to immutable document versions. `ReviewerNote` and `AuditEvent` preserve who changed what and when. Membership roles are organizer, contributor, reviewer, and viewer, with explicit permissions defined independently of their display names.

## Review quality

Build an attorney-reviewed evaluation set spanning jurisdictions, procedural postures, readable documents, scans, incomplete records, and benign passages containing alarming words. Measure unsupported claims, citation correctness, missed issues, contradictory-evidence handling, and extraction failures. Include negation, quoted allegations, strategic decisions, harmless errors, exceptions, and incomplete docket examples.

Use citations and coverage reporting rather than an unsupported “case strength” or numerical legal confidence score. Record the model, prompt, retrieval corpus version, extraction version, and reviewer decisions for reproducibility. Do not infer that an absent docket entry proves an event did not occur.

## Before accepting real records

Implement authentication, verified consent, server-side case permissions, encrypted storage, audit logging, deletion/retention controls, vendor data-use terms, incident response, and a legal review of privilege/confidentiality representations. Test cross-case access isolation. Do not claim that upload creates an attorney-client relationship or privilege. Avoid automatically sending case records to a third party or filing documents with a court.

## Suggested first production milestone

Start with one jurisdiction and one clearly defined review purpose, such as organizing post-conviction records for a lawyer. Deliver reliable extraction, source-linked questions, completeness tracking, and human review before broadening legal coverage. Deadline assessment should be a separate, attorney-designed workflow with verified service dates, procedural history, and applicable rules.
