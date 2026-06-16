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

> Complete this section after the build is finished.

- **What worked well:**
- **What changed from the original plan:**
- **Bugs or issues encountered:**
- **How Claude Code helped:**
- **Where Claude Code was wrong or needed correction:**
- **What I would do differently next time:**
