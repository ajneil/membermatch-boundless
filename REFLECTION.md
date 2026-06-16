# REFLECTION.md — MemberMatch AI

This file should be completed and adjusted as the project is built. It is intentionally drafted before implementation so the main trade-offs are clear upfront.

---

## Trade-offs

### Focused AI workflow over a larger platform

The challenge is open-ended and recommends spending no more than 6–8 hours. The decision was to prioritise one clean vertical slice: a member describes what they want, the backend sends that request and a mock catalogue to an AI model, the response is validated with Zod, and the UI renders explainable recommendations.

This means the project demonstrates the core product and engineering challenge without becoming a half-finished membership platform.

---

### Lightweight Firebase Auth over full account management

Authentication is listed as optional in the brief. Lightweight Firebase Auth is included because the product concept benefits from a member-facing context.

The trade-off is that auth is intentionally shallow: it supports the demo and member-personalisation concept, but does not include a full account dashboard, roles, password reset polish, or member profile management.

In production, authentication would need to be integrated with the organisation's real identity/member system.

---

### Mock catalogue over live Boundless data

The app uses a fictional local benefits catalogue rather than live Boundless data.

This was deliberate because:

- The challenge is about the product and AI workflow, not scraping
- Live data integration would add risk and time
- A mock catalogue keeps the AI bounded and testable
- It avoids implying the prototype uses official Boundless data

In production, this catalogue could come from a CMS, CRM, member-benefits API, or a retrieval layer.

---

### Local catalogue over vector database / full RAG

A vector database would be unnecessary for a small catalogue. Passing the catalogue directly into the model keeps the system simple and reviewable.

If the catalogue grew significantly, the next step would be retrieval-augmented generation using:

- Structured metadata filters
- Embeddings
- Chunking/indexing
- Reranking
- Permission-aware retrieval
- Source attribution

For this challenge, a local catalogue better fits the timebox.

---

### Schema-shaped output over free text

Free text is hard to trust programmatically. The model is asked to return structured JSON with:

- intent summary
- recommendations
- benefit IDs
- reasons
- confidence levels
- missing information
- follow-up question

The server validates this output with Zod before returning it to the frontend. This means `JSON.parse()` alone is not treated as enough; the app checks that the model output matches the expected application contract.

---

### Zod validation over trusting the provider

Even though Gemini Flash supports structured output, the application still validates the response itself.

The model is an untrusted external dependency. Zod validation ensures that invalid confidence values, missing fields, malformed recommendation objects, or invented structures do not silently enter the UI.

---

### No Firestore persistence in the core version

Firestore profile persistence and recommendation history are useful features, but they are deliberately treated as stretch goals.

For the core version, persistence is not necessary to demonstrate:

- full-stack request/response flow
- AI integration
- schema validation
- product UX
- TypeScript structure

In production, Firestore could store:

- member preferences
- saved recommendations
- recommendation feedback
- catalogue metadata
- admin-managed benefit content

A scheduled Cloud Function could also run nightly to pre-compute recommendations for members based on saved preferences — removing the need for a real-time AI call on every visit.

---

### Provider adapter over provider lock-in

The AI provider is isolated behind a small adapter. The rest of the application does not directly depend on Gemini SDK details.

This makes it easier to swap providers based on:

- cost
- latency
- structured output support
- reliability
- future company preference

---

### Explainable recommendations over chatbot conversation

A chatbot could be built quickly, but it would be less structured and harder to evaluate.

The recommendation-card approach better demonstrates product thinking:

- users see concrete options
- each option has a reason
- confidence is visible
- missing information is surfaced
- the next step is clear

This makes the AI output easier to understand and trust.

---

### Next.js API route over Firebase Cloud Functions

The recommendation API runs as a Next.js route handler within Firebase App Hosting rather than as a separate Cloud Function.

This is the right choice for a synchronous request/response flow — the route handler runs server-side, keeps API keys secure, and avoids the overhead of a second deployment target and cross-origin configuration.

Cloud Functions would be the right tool if the recommendation flow were scheduled or event-driven (e.g. nightly pre-computed recommendations based on saved member preferences).

---

## Limitations

- The catalogue is fictional and small.
- The app does not use live Boundless data.
- Recommendations are only as good as the mock catalogue and prompt.
- There is no long-term recommendation history in the core version.
- There is no admin interface to update benefits.
- There is no full eval framework for measuring recommendation quality.
- Auth is lightweight and not integrated with a real membership system.
- The model may still produce imperfect matches, although the output shape is validated.

---

## What I would improve with more time

### Product improvements

- Add saved recommendations
- Add member feedback: "useful / not useful"
- Add a richer member profile
- Add recommendation history
- Add "compare these benefits" view
- Add admin-managed catalogue content
- Add source links for each benefit

### AI improvements

- Build an eval dataset of common member scenarios
- Measure recommendation quality across prompt/model versions
- Add retrieval for larger catalogues
- Add reranking based on member context
- Add confidence calibration rules
- Extend the provider failover chain (Vertex → Gemini is built) with the non-Google third
  tier (e.g. Heroku-hosted inference) and per-tier circuit breaking
- Add automated prompt regression tests

### Engineering improvements

- Persist member preferences in Firestore
- Expand the single Playwright happy path into a broader E2E suite (edge cases, auth flows)
- Add analytics on recommendation usage
- Add rate limiting on recommendation endpoint
- Add more robust server-side auth/session checks
- Add CI for tests and linting
- Add a scheduled Cloud Function for pre-computed recommendations

#### Deliberately deferred UI polish

A few UI refinements were consciously left out as scope choices, not oversights:

- **Joined search-bar input group for the follow-up question** — purely cosmetic; the current stacked input + button layout is already functional and accessible.
- **First-visit dismissible disclaimer banner** — the persistent footer disclaimer already covers this, and is arguably better for a reviewer, who should always see it rather than dismiss it once.
- **Swapping category emoji tiles for an SVG icon library** — would add a dependency for marginal visual gain; the dependency-free emoji tiles are adequate as decorative anchors.

### Production improvements

- Integrate with a real member identity provider
- Integrate with a CMS or benefits API
- Add access control around member-only benefits
- Add audit logging for AI recommendations
- Add privacy controls and data retention policy
- Add monitoring for latency, cost, validation failures, and provider errors

---

## AI usage

### Planning

AI was used before implementation to help narrow the open-ended brief into a focused product concept. Several possible project ideas were considered, and MemberMatch AI was selected because it demonstrates practical AI usage in a domain-relevant way while remaining achievable in the recommended 6–8 hour timebox.

Claude Code was used to produce the planning documents:

- `PLAN.md`
- `ARCHITECTURE.md`
- `STYLE_GUIDE.md`
- `CLAUDE.md`
- `REFLECTION.md`

These documents define the product scope, technical approach, trade-offs, and constraints before implementation begins.

---

### Implementation

Claude Code was used for implementation in structured phases:

1. Project setup, folder structure, schemas, and mock catalogue
2. Prompt builder and AI provider adapter
3. Recommendation API route
4. UI components and result states
5. Auth shell
6. Tests and documentation

AI was used to accelerate implementation while keeping scope and architecture constrained by the planning documents.

---

### Code review and corrections

Generated code was reviewed manually.

Particular attention was paid to:

- Whether API keys are kept server-side
- Whether AI output is validated before use
- Whether the model can invent catalogue items
- Whether auth complexity is growing beyond scope
- Whether any dependency is unnecessary
- Whether UI copy overstates what the AI can do
- Whether tests cover the most important contracts

---

## Final Reflection Notes

### What worked well

- **Freezing a shared contract before parallelising.** Committing the catalogue, Zod schemas,
  types, and mock provider to `main` first meant two Claude Code agents could build the AI
  pipeline and the UI concurrently in separate git worktrees without inventing divergent
  shapes. The feature-sliced architecture made this clean — each slice owned its layer.
- **The mock provider as a load-bearing decision.** `AI_PROVIDER=mock` returning a
  deterministic, catalogue-grounded response meant tests, a cold reviewer run, and the
  recorded demo all work with zero credentials and are immune to provider overload.
- **Grounding as a step distinct from Zod.** Separating "is the response well-formed" (Zod)
  from "do these benefits actually exist" (grounding) is what enforces the core guarantee that
  the AI cannot invent benefits — and it caught a real edge case (see below).
- **Test-first on the contract layers.** Writing failing tests against the schema/grounding
  contract before implementing held the generated code to its contract.

### What changed from the original plan

- **Provider decision flipped to Vertex-primary.** The original lean was the Gemini Developer
  API for setup simplicity. Real experience overrode this: the Developer API returned frequent
  `503` overloads *even on a Blaze plan*, and making Vertex AI the primary (with Gemini as
  fallback) resolved it. The architecture became an explicit failover chain.
- **Testing scope increased.** Moved from "minimal tests" to a differentiated test-first
  strategy (high coverage on logic/API, selective component tests, one Playwright E2E).
- **The build ran in parallel, not strictly sequentially.** PROMPTS.md is written as linear
  phases, but Phase 1 was split at the contract-freeze line and the independent UI and
  pipeline phases ran concurrently via worktrees, then converged through PRs.

### Bugs or issues encountered

- **Empty-state vs `min(1)` schema contradiction.** The response envelope was specified as
  "a `200` with a valid `AiRecommendation` whose `recommendations` is `[]`" — but the schema
  required `min(1)`, so an empty array is *not* a valid `AiRecommendation`. Resolved by
  splitting into two schemas: `AiRecommendationSchema` (`.min(1)`, validates raw model output)
  and `RecommendationResponseSchema` (`.min(0)`, the post-grounding API body).
- **Divergent branches during convergence.** A feature PR merged on GitHub while the
  coordinating session had unpushed local commits, producing divergent `main`. Resolved with a
  clean rebase (the PR had already carried the shared commits in, so only the coordinator's
  later commits replayed).
- **Bleeding-edge toolchain quirks.** Next 16 dropped `next lint` (switched to `eslint .`
  directly); Zod v4's API differs from v3 (error access, top-level validators) and needed
  watching in the schema work.
- **iOS Safari sign-in: "missing initial state".** Signing out then back in on iOS Safari
  can land on Firebase's auth-handler page (`*.firebaseapp.com`) showing *"Unable to process
  request due to missing initial state."* Cause: the app is served from `*.hosted.app` but
  the Firebase `authDomain` is the cross-domain `membermatch-boundless.firebaseapp.com`, and
  Safari's storage partitioning (ITP) makes the handler's `sessionStorage` initial state
  unreadable. Because that page is on Firebase's own origin, the app cannot catch or restyle
  it. **Mitigation shipped:** a "Start over" control (on the sign-in screen and the signed-in
  bar) that signs out, clears web storage, and hard-reloads to a clean state — it covers
  in-app weirdness but, by design, cannot touch the cross-origin handler page. **Real fix
  (production):** serve the auth handler same-origin — a custom domain with `authDomain`
  pointed at the app's own host plus a rewrite for `/__/auth/**` — so the storage is
  first-party and never partitioned. Deferred as infrastructure beyond the take-home's scope;
  desktop and most browsers are unaffected.

### How Claude Code helped

- Drafted the planning documents, scaffolded the project, and wrote the test-first schemas.
- Ran the parallel build as separate agents over the frozen contract, with a coordinating
  session reviewing PRs, running the integration-seam check, and resolving cross-cutting
  contract decisions centrally.

### Where Claude Code was wrong or needed correction

- **The initial provider recommendation (Gemini Developer API over Vertex) was wrong** for this
  workload — corrected by real production experience of overloads on Blaze.
- **The response-envelope spec it wrote was self-contradictory** (the empty-state vs `min(1)`
  issue above). It was caught by the *other* build agent flagging the seam, then fixed
  centrally — a good argument for an explicit coordinator role rather than letting any one
  agent self-resolve a shared-contract change.

### What I would do differently next time

- **Freeze the response *envelope*, not just the data shape, up front.** The empty-state
  contradiction came from pinning the catalogue/schema but leaving the route's success/error
  body shape implicit until merge time.
- **Decide the PR-vs-direct-commit workflow before the first commit**, given `main`
  auto-deploys — coordinator doc/config commits ideally go through the same PR gate.

### Phase 7 live verification

- **Vertex (primary) completes end-to-end live.** A real Google sign-in plus a real
  recommendation request returns grounded cards via Vertex AI — verified locally with
  `AI_PROVIDER=live` against Application Default Credentials.
- **The failover *mechanism* is proven.** Forcing a Vertex failure (an invalid
  `VERTEX_LOCATION`) produced exactly the intended chain, confirmed via the provider logs:
  Vertex `404` is caught → the Gemini Developer API tier is attempted → both exhausted →
  a controlled `502` → the UI's graceful "couldn't create recommendations" state. No crash,
  no raw provider text reaching the client.
- **Honest limitation: the Gemini fallback can't currently *complete*.** The fallback attempt
  returned `429 RESOURCE_EXHAUSTED` ("prepayment credits depleted") — a billing state on the
  Developer API key, not a code fault. I chose **not** to fund prepay credits for a prototype
  whose primary (Vertex) is reliable: the failover path is wired and verified to execute and
  fail safe, but the secondary gateway is not a hot standby able to serve traffic right now.
  Re-enabling it is purely a billing top-up, no code change. This was a deliberate
  cost-discipline trade-off, not an oversight.
- **A key insight from this:** the silent failover `catch` blocks were made to log the failing
  tier and status server-side — that observability is what surfaced the `404`→`429` chain
  above, and it stays in as a small production-monitoring improvement.
