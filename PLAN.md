# PLAN.md — MemberMatch AI

## Brief Summary

Build a small full-stack application where a signed-in member describes what they want from their membership in plain English. The app uses AI to recommend relevant benefits, events, or offers from a small curated mock catalogue, returning validated, schema-shaped recommendations with reasons, confidence levels, missing information, and a useful follow-up question.

This project is intentionally scoped as a focused technical challenge: the goal is to demonstrate full-stack fundamentals, practical AI usage, TypeScript quality, product thinking, and clear trade-off decisions within a 6–8 hour time expectation.

---

## Product Concept

**MemberMatch AI** helps members discover relevant benefits without needing to browse a large catalogue manually.

Example user requests:

- "I'm retired and looking for local social activities near Brighton."
- "I want affordable days out with my grandchildren."
- "I work in the public sector and want discounts on travel and family activities."
- "I'm looking for wellbeing activities and low-cost things to do at weekends."

The app returns:

- A short summary of the user's intent
- 3–5 recommended benefits from the mock catalogue
- A reason for each match
- A confidence level
- Missing information that would improve the match
- A suggested follow-up question

---

## Users

The prototype is inspired by a Boundless-style membership organisation serving current and retired civil service / public sector workers.

Target users include:

- Retired members looking for social events and leisure activities
- Working public-sector members looking for discounts and benefits
- Families looking for affordable days out
- Members who know what they want but not where to find it in the benefit catalogue

This project does **not** use live Boundless data. It uses a fictional/mock catalogue to demonstrate the product and AI workflow safely.

---

## Scope Decisions

### What I'm building fully

| Feature | Reason |
|---|---|
| Lightweight Firebase Auth sign-in | Auth is listed as optional, but it supports the member-personalisation concept and is quick to set up |
| Plain-English recommendation form | Core product interaction |
| Optional member preference inputs | Makes recommendations feel personalised without needing a complex profile system |
| Local mock benefits catalogue | Keeps the AI bounded and avoids scraping or relying on live data |
| Server-side recommendation API route | Demonstrates full-stack structure and separation of concerns |
| AI-powered recommendation generation | Core technical requirement |
| Schema-shaped AI output | Shows production-minded AI usage |
| Zod validation of model output | Prevents untrusted model text becoming trusted app data |
| Catalogue grounding of model output | Enforces the core "no invented benefits" guarantee that Zod alone cannot |
| Mock AI provider (`AI_PROVIDER=mock`) | Lets a reviewer run the full flow with no keys; also the test seam and demo fallback |
| Server-side token check + rate limit on the API route | The recommendation endpoint is billable, so it must not be openly callable |
| Recommendation result cards | Clear UX around AI output |
| Missing information + follow-up question | Shows AI as a helpful assistant, not just a search box |
| Loading, empty, and error states | Expected for a polished technical challenge |
| Test-first coverage of logic + API, one Playwright happy path | TDD on contract-bearing code verifies AI-generated output; one E2E proves the slice without an E2E suite |
| README and reflection | Explains decisions, trade-offs, and AI workflow clearly |
| Deployment or recorded demo | Satisfies deliverable expectations |

### What I'm deliberately not building in the core version

| Skipped | Reason |
|---|---|
| Firestore profile persistence | Useful in production, but not needed for the core AI recommendation workflow |
| Recommendation history | Nice-to-have, but requires persistence and extra UI |
| Admin benefit editor | Too much surface area for a 6–8 hour challenge |
| Full RAG / vector database | Overkill for a small curated catalogue |
| Live Boundless data integration | Avoids scraping, brand confusion, and reliance on external data |
| Role-based access control | Not needed for a single-user prototype |
| Complex chat interface | A focused recommendation flow is easier to evaluate and demo |
| Multi-step onboarding | Adds UX complexity without improving the core technical signal |

---

## Authentication Strategy

The brief lists authentication as optional. Lightweight Firebase Auth is included because the product concept benefits from member personalisation.

Authentication is used to:

- Give the app a realistic member-facing shape
- Allow the AI prompt to include basic signed-in member context
- Show how this could sit inside a real membership product

Authentication is **not** used to build a full account system, dashboard, or role model. If time becomes tight, the AI recommendation workflow takes priority over expanding auth functionality.

---

## AI Strategy

The AI model is used to interpret messy natural-language member needs and map them to a bounded mock catalogue.

The model should:

1. Understand the user's request
2. Match the request to catalogue items
3. Explain why each recommendation is relevant
4. Assign a confidence level
5. Identify missing information
6. Suggest a useful follow-up question

The model should not:

- Invent benefits not present in the catalogue
- Claim to access live Boundless data
- Make financial, legal, medical, or safety-critical claims
- Return unstructured free text
- Bypass server-side validation

All model output must be parsed and validated with Zod before it is returned to the frontend.

---

## Runtime AI Provider

**Gemini Flash** is the selected provider.

Reasons:

- Low latency and cost for a short-context recommendation task
- Strong structured output / JSON-mode support
- Straightforward API key setup
- Provider logic is isolated behind an adapter — swapping to OpenAI or Anthropic requires only changing the adapter file

### Access mode: Vertex primary, Gemini fallback

Live access uses a **failover chain: Vertex (primary) → Gemini Developer API (fallback)**,
both via the unified `@google/genai` SDK behind the adapter. This is driven by real
experience: the Developer API returned `503` "model overloaded" errors **even on the Blaze
paid tier**, and moving the primary to Vertex (with Gemini, then a non-Google backend, as
fallbacks) is what resolved it.

- **Vertex** — keyless via ADC / the App Hosting runtime service account; higher, more
  reliable capacity. Requires enabling the Vertex AI API and granting `roles/aiplatform.user`.
- **Gemini Developer API** — Blaze-billed key, used as automatic fallback on Vertex overload.
- **Heroku-hosted inference** — the production third tier; documented here, not built in the timebox.

Each tier gets a backoff retry before failing over. On full exhaustion the route returns a
controlled error, and **the demo is recorded in `AI_PROVIDER=mock`** so capacity can never
affect the submission. The adapter keeps all of this swappable and the mock path keeps local
dev / tests / reviewer runs credential-free.

---

## Time Allocation — 6 to 8 Hours

| Phase | Task | Target Time |
|---|---|---:|
| 0 | Initialise repo, install deps, confirm env setup, prove Gemini key works | 30–45 mins |
| 1 | Schemas, mock catalogue, prompt builder, provider adapter (gemini + mock) | 60–75 mins |
| 2 | Recommendation API route: validation, timeout, Zod, grounding, auth/rate-limit | 45–60 mins |
| 3 | Recommendation form and result UI | 75–90 mins |
| 4 | Loading, empty, and error states | 30 mins |
| 5 | Firebase Auth shell + server token verification | 45–60 mins |
| 6 | Component tests + one Playwright happy path (mock mode) | 45–60 mins |
| 7 | Deploy to Firebase App Hosting (prove a hello-world deploy early, in Phase 0) | 30–45 mins |
| 8 | README, reflection, Loom demo | 45–60 mins |

> Testing is **differentiated, not a separate big phase**. Logic and API tests are written
> **test-first inside phases 1–2** (the contract test before the implementation), so by
> Phase 6 only component tests and the single E2E remain. AI-assisted coding makes
> test-first cheap and compresses phases 1–4 well under these figures. The remaining risk
> sits in setup, auth, and deploy (Phase 0/5/7) — get a green deploy and a working Gemini
> call proven on day one, where there is buffer, not at the end where there is none.

---

## Prioritisation Principle

The core of this challenge is a reliable AI-assisted product workflow, not infrastructure breadth.

If time runs short, prioritise:

1. A working end-to-end recommendation flow (runnable in `mock` mode with no keys)
2. Validated **and grounded** schema-shaped AI output
3. Clear, useful UI
4. Basic tests around schemas and prompt helpers
5. A strong README explaining decisions and trade-offs

Authentication and deployment are useful but secondary to the AI recommendation workflow.

---

## Stretch Goals

Only attempt these after the core app is complete, tested, documented, and demoable.

| Stretch | Why it could be useful |
|---|---|
| Save member preferences to Firestore | Makes personalisation persistent |
| Save recommendation history | Lets members revisit previous results |
| Add "favourite benefit" action | Small product enhancement |
| Add admin-editable catalogue | More realistic CMS-style workflow |
| Add simple eval fixture set | Demonstrates AI quality thinking |
| Add streaming status copy | Improves perceived performance |

---

## Definition of Done

The project is complete when:

- A user can sign in or continue through the lightweight auth flow
- A user can describe what they want from membership
- The backend calls Gemini Flash via the provider adapter (or the mock provider with no keys)
- The AI response is schema-shaped, validated with Zod, and grounded against the catalogue
- The UI renders useful recommendations with reasons and confidence
- Errors are handled gracefully
- The README explains setup, AI usage, provider choice, trade-offs, and future improvements
- The project can be reviewed via live demo or recorded walkthrough
