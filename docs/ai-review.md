# AI legal-record review

## Activation status

The AI implementation and protected Vercel backend have been deployed. The owner approved the server-only service credential, but Vercel's connected integration returned HTTP 403 when creating it. No credential was created. The private workspace displays an account-setup state and disables review requests until the connection is configured. No live model request has been verified yet; the account may also require AI Gateway activation or credit verification. The offline model tests use a mock, and are not evidence that live AI review is active.

## Architecture

The public GitHub Pages demo remains static. Its AI action links to the existing owner-private REDEEM Site. Users add documents in that workspace and expressly consent before selected document names, extracted text, jurisdiction, and case stage are sent for AI review. Browser sessions on the public and private origins are separate.

The private Site runs `worker/private-site.js`. Sites supplies authenticated visitor identity and keeps the existing audience policy. The worker serves public application assets from the GitHub Pages distribution; it never forwards user identity, cookies, authorization, or query parameters to GitHub. The AI routes require authenticated Site identity or a server-held service credential, reject cross-origin browser requests, and proxy only to the configured Vercel backend.

Service checks use Sites' existing `OAI-Sites-Authorization` credential and a separate `X-REDEEM-Service-Authorization` application credential. They do not impersonate a visitor. The Worker entrypoint keeps Cloudflare's execution context separate from the injectable fetch dependency used by offline tests.

`api/review.js` is a Node function deployed on Vercel. It requires `REDEEM_BACKEND_TOKEN` before reading a review or calling a model. The private Site stores the same secret server-side. The browser never receives it. Vercel supplies OIDC authentication for AI Gateway; no provider key is embedded in source or the website.

## Model and scope

The deployment's `AI_GATEWAY_MODEL` must be an exact ID from the live AI Gateway catalog. The current catalog was checked December 5, 2026; `openai/gpt-6.2-sol` supports reasoning and structured output. Configuration stays server-side so a visitor cannot select arbitrary models or budgets. The catalog lists standard input at $2 per million tokens and output at $10 per million tokens below its long-context tier. Actual token usage and pricing determine cost; bounded input/output is not an account billing cap.

The initial review supports up to 30 documents, 300 pages or text sections, and 120,000 extracted characters. The request is rejected when it exceeds a limit. There is no silent truncation of uploaded text. The model output is bounded, streamed with status messages, and cancelled on timeout or client cancellation. This is an initial single-request analysis, not an unlimited complete-record audit.

The model is asked to reason across the selected records rather than require stock phrases. It must distinguish allegations, court findings, rejected claims, quotations of other cases, and missing context. It returns potential issues, exact supporting passages, legal questions, missing records, alternative explanations, and limitations. It may return no issues when the selection cannot support an assessment. It never automatically files, sends a packet, verifies a claim, calculates a filing deadline, or predicts overturn odds or compensation.

## Public legal sources

The backend selects up to four public authorities from the curated catalog and retrieves limited excerpts from Cornell LII. Only fixed catalog URLs can be fetched; case names and document facts are not added to external searches. Retrieval failures are explicit. The model may cite only supplied retrieved source IDs. Other legal questions remain for independent research. Retrieved excerpts are limited and cached briefly as public data. This does not check subsequent treatment, identify every applicable state authority, or supply a citator.

## Evidence checks

Every proposed issue needs exact supporting quotations from known selected document IDs and page/section numbers. Whitespace, PDF line wraps, ligatures, and split-word normalization use an offset map to restore the verbatim original quote. An unsupported quotation excludes the entire suggestion. Invented authority IDs are removed. If suggestions are excluded, their original model summary is replaced with a neutral verification summary. These checks establish source attribution, not the correctness of the model's legal interpretation.

Each accepted item starts Unreviewed. Human notes are preserved when a subsequent review identifies the same item, and changed reasoning requires fresh review. A new workspace cannot be overwritten by a late AI response. Re-screening with the local rules preserves AI notes and items. The review records its selected-document coverage, model, completion time, token counts, and public-source provenance. Changes to the record are marked as requiring an updated review.

The percentage tracker continues to measure the human review queue. It is not a legal confidence score, a probability of reversal, or a predicted case outcome.

## Privacy

REDEEM does not persist the submitted document text or AI output in its application server. The result stays in browser session storage and can be included in the user's downloaded packet. Hosting and model services handle requests under their own policies; the UI explains the transfer before consent. This prototype does not promise privilege, create an attorney-client relationship, or provide a production encrypted case vault. Use fictional or redacted records while testing. The confidential strategy presentation remains excluded from all public source and distribution.

## Deployment

Keep GitHub source on `main` and public static output on `gh-pages`. Vercel builds the backend using `vercel.json` and `scripts/build-backend.mjs`; the output directory is `backend-public`, and the protected model function is outside it. The GitHub integration was unavailable for this repository, so the initial backend deployment uses the connected Vercel API with a checked source-file snapshot. Future source pushes do not automatically redeploy that backend until Git integration is configured.

Set these Vercel production/preview variables through the hosting provider:

- `AI_GATEWAY_MODEL`: a verified live model ID.
- `REDEEM_BACKEND_TOKEN`: a strong random secret shared only with the private Site.

Set these private Site variables through Sites:

- `AI_BACKEND_URL`: the verified production Vercel origin.
- `REDEEM_BACKEND_TOKEN`: the same secret, marked secret.
- `AI_DEPLOYMENT_BYPASS`: the project-scoped deployment-protection service credential, marked secret, only after owner approval. Keep Vercel's deployment protection enabled.
- `AI_CONNECTION_PENDING`: `true` until the service connection has been authorized and configured. While set, the worker returns a setup status without calling the protected backend.

Run `node scripts/build-private-site.mjs` only in the retained private Site checkout. It preserves the Site ID and audience, removes static mode, and prepares the worker entrypoint. Publish that checkout through Sites. The regular GitHub build does not generate or publish the private worker entrypoint.

Never commit real environment values, `.vercel`, `.netlify`, private deployment credentials, or legal case records. AI Gateway activation, credit availability, or a payment-method verification may require the account owner. Handle that state explicitly instead of displaying a fake completed review.

## Validation

The offline suite checks consent and bounds, verbatim quote recovery, fabricated quote rejection, invented authority filtering, strict output shape, rejection of outcome predictions, public-source fetch restrictions, authentication, private proxy behavior, NDJSON completion, cancellation-safe state, note preservation, and cross-case late-response protection. Mocked model tests do not establish live model performance. A separate synthetic-record live test is required before claiming the hosted model path works; no real case file should be used for that smoke test.
