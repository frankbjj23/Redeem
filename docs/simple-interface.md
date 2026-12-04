# Simpler REDEEM interface

Reviewed December 4, 2026. This is a design review of public pages and published usability guidance, not a user study or an endorsement by these organizations.

## References and decisions

- [Clear My Record](https://www.clearmyrecord.org/) presents a plain-language purpose, a county selection, and one starting action. It explains the process in short steps and points eligibility questions to legal help. Its site now directs applicants to public defenders or legal aid instead of taking applications directly. REDEEM adopts a clear starting task and human legal review, not its record-clearance eligibility process.
- [Upsolve](https://upsolve.org/) gives its main starting action visual priority, then explains a sequence of concrete steps. The public page also displays reviews describing the process as straightforward. Those testimonials are not independent usability validation. REDEEM adopts a clear next action and a short process description; it does not adopt financial or legal outcome claims.
- [GOV.UK: Structuring forms](https://www.gov.uk/service-manual/design/form-structure) recommends starting with one thing per page and asking only for information with a defined purpose. REDEEM keeps the core case task together and moves optional case details and research fields behind disclosures.
- [Nielsen Norman Group: Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) recommends initially showing essential options, with specialized features available when requested. REDEEM replaces its permanent sidebar with My case, Documents, and Tools. The calculator, packet, checklist, and notes stay available. Chronology, recovery notes, supporters, and reference sources are under Case options.

## Primary experience

The default page is the fictional case, without a separate marketing page. It has the supplied identity, a large review-progress ring, one Add documents button, a short list of potential issues, and a packet download. Opening an issue shows the cited evidence, a question for a lawyer, status, and notes. Extra context and legal research fields are collapsed. Mobile text remains centered throughout the application.

## Meaning of the percentage

The ring measures completion of the flagged-issue review queue only:

`(issues marked Verified by reviewer + issues marked Dismissed) / all flagged issues × 100`

An empty queue shows 0%, rather than implying that an unexamined case is complete. Needs more records remains incomplete. New issues can reduce completion. The display rounds to the nearest whole percentage, stays below 100% while any issue is open, and reaches 100% only when all flagged issues are reviewed. The UI exposes this formula and its limits next to the tracker. Verified and total potential issue counts remain separate.

This demo cannot estimate the probability of a conviction being overturned. Phrase counts, reviewer labels, and review completion are not calibrated predictors of legal relief. Even 100% does not establish a complete record, a viable claim, factual innocence, a filing deadline, a court finding, or compensation eligibility. No overturn score or case-strength model is generated or exported.

## Validation

The progress tests exercise empty queues, pending records, verification, dismissal, additions to the queue, and rounding. DOM integration tests cover the new navigation, issue review and progress updates, source navigation, text upload, screening preservation, exports, the calculator, and clearing a case. Browser review checks desktop and narrow layouts, readable controls, centered mobile text, and the main user flow. These checks do not constitute independent user research.
