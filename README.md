# MemberMatch AI

MemberMatch AI is a small full-stack application that helps a signed-in member discover relevant membership benefits using natural language.

A user describes what they want from their membership — for example family days out, travel savings, local social activities, or wellbeing support — and the app uses AI to recommend relevant benefits from a small mock catalogue.

> This is a technical challenge prototype. It uses fictional/mock benefit data and does not use live Boundless data.

---

## Project Overview

Many membership organisations offer a wide range of benefits, events, discounts, and services. The challenge for members is often discovery: they may know what they want, but not which category to browse or which benefit is relevant.

MemberMatch AI explores a simple solution:

```txt
member need in plain English
  → AI interpretation
  → bounded catalogue matching
  → validated structured recommendations
  → explainable result cards
```

---

## Target Users

This prototype is inspired by a Boundless-style membership organisation serving current and retired civil service / public sector workers.

Example users:

- A retired member looking for local social activities
- A parent looking for affordable days out with children or grandchildren
- A public-sector worker looking for travel or leisure savings
- A member who wants wellbeing or community activities but does not know where to start

---

## Core Features

- Lightweight member sign-in
- Plain-English recommendation request form
- Optional member context such as life stage, interests, and location
- Mock benefits catalogue
- AI-powered recommendation endpoint
- Schema-shaped AI output
- Zod validation before returning model output to the client
- Recommendation cards with reasons and confidence levels
- Missing information and suggested follow-up question
- Loading, empty, and error states

---

## Tech Stack

| Area | Tool |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| UI | React |
| Auth | Firebase Auth |
| AI provider | Gemini Flash — Vertex AI (primary) → Gemini Developer API (fallback), via a provider adapter |
| Validation | Zod (schema) + catalogue grounding |
| Styling | Tailwind CSS |
| Testing | Vitest + React Testing Library + Playwright |
| Deployment | Firebase App Hosting |

---

## How AI Is Used

AI is used to interpret a member's natural-language request and recommend relevant catalogue items.

The model receives:

- The user's request
- Optional member context
- A small mock catalogue of benefits
- Strict instructions not to invent benefits
- A required JSON response shape

The model returns:

- A summary of the user's intent
- Recommended benefits
- Reasons for each match
- Confidence levels
- Missing information
- A suggested follow-up question

The server then validates the output with Zod before returning it to the frontend.

---

## Why Gemini Flash

Gemini Flash was chosen as the runtime model because:

- **Low latency and cost** — well-suited for a short-context recommendation task where response time matters
- **Strong structured output support** — `responseMimeType: application/json` + `responseSchema` push the model to emit parseable JSON, which pairs well with the Zod validation layer
- **Swappable** — the provider adapter isolates SDK details, so the rest of the app does not depend on Gemini directly

### Access decision: Vertex primary, Gemini Developer API fallback

The same Gemini Flash model is reachable through two gateways, and the choice between
them was driven by real reliability experience, not theory:

- The **Gemini Developer API** (API-key access) returned frequent `503` "model overloaded"
  errors — and crucially this happened **even on a Blaze (paid) plan**, not just the free tier.
- Moving the **primary** path to **Vertex AI** (keyless, via Application Default Credentials
  locally and the App Hosting runtime service account in production) resolved the overloads.

So `provider.ts` runs a **failover chain**: Vertex AI (primary) → Gemini Developer API
(fallback) on overload, with exponential-backoff retry per tier before failing over. A
non-Google third tier (Heroku-hosted inference) is documented as the next fallback but not
built in this version.

**Verified live, with one honest caveat.** Vertex (primary) completes real recommendations
end-to-end in live mode. The failover *mechanism* is proven: forcing a Vertex failure shows
the chain catch the error, attempt the Gemini tier, and — when both are exhausted — return a
controlled `502` and a graceful UI state (never raw provider output). The Gemini fallback's
prepay credits are currently depleted, so the secondary gateway is wired and verified to
execute but is not a hot standby able to serve traffic right now — a deliberate cost choice
for a prototype, re-enabled by a billing top-up with no code change.

A **mock provider** (`AI_PROVIDER=mock`) returns a deterministic, schema-valid,
catalogue-grounded response with **no credentials at all** — used for tests, reviewers
running the app cold, and the recorded demo (so it is immune to provider overload).

---

## Why This AI Approach

The app uses AI where it adds practical value: interpreting messy, natural-language user intent.

It does **not** use AI for things that deterministic code can handle better, such as:

- Request validation
- Catalogue data structure
- API response contracts
- UI rendering
- Auth state

The recommendation flow is intentionally bounded by a known catalogue. This reduces hallucination risk and makes the output easier to validate and explain.

---

## Architecture

```txt
Signed-in member (Firebase Auth)
  ↓  request + ID token
POST /api/recommend
  ↓  verify ID token (bypassed in mock mode) · rate limit
Request validation (Zod)
  ↓
Mock catalogue loaded server-side
  ↓
Prompt builder  (catalogue + JSON shape + "do not invent" + request framed as DATA)
  ↓
AI provider adapter   →  Vertex (primary) → Gemini (fallback)  |  mock
  ↓
JSON.parse  (its own failure path)
  ↓
Zod validation  (AiRecommendationSchema)
  ↓
Grounding  (drop unknown benefitIds; title/category from catalogue)
  ↓  RecommendationResponse
Recommendation cards rendered
```

The code is **feature-sliced** (`src/features/recommendations/`): UI, client API, and
server logic each own their layer, with server-only modules (provider, prompt, grounding,
catalogue) never imported by client components. Provider-specific AI code is isolated behind
a small adapter, so swapping or extending the failover chain only touches the adapter.

---

## Schema Validation and Grounding

The model is an untrusted external dependency, so its output passes through **two distinct
checks** before it reaches the user. They catch different failures.

### 1. Schema validation (Zod) — checks the *shape*

`JSON.parse` and Zod validation are separate steps with separate failure handling (parseable
JSON is not enough — it must match the application contract). Two schemas are used
deliberately:

```ts
// Validates RAW MODEL OUTPUT — the model must propose 1–5 recommendations.
// Zero recommendations from the model is a failure and triggers a retry.
const AiRecommendationSchema = z.object({
  userIntentSummary: z.string().min(1),
  recommendations: z.array(RecommendationItemSchema).min(1).max(5),
  missingInformation: z.array(z.string()),
  followUpQuestion: z.string().optional(),
});

// The API response body — AFTER grounding, the list may legitimately be empty,
// so this allows 0–5. An empty array is a valid 200 empty-state, not an error.
const RecommendationResponseSchema = AiRecommendationSchema.extend({
  recommendations: z.array(RecommendationItemSchema).max(5),
});
```

### 2. Grounding — checks the *facts*

Zod confirms the response is well-formed, but it does **not** know the catalogue. A separate
grounding step enforces the core product guarantee that **the AI cannot invent benefits**:

- Any recommendation whose `benefitId` is not in the catalogue is **dropped**.
- For the rest, the display `title` and `category` are **overwritten from the catalogue**, so
  what the user sees never comes from the model — only the `reason` is model-authored text.

If grounding removes everything, the API returns a `200` empty-state (handled in the UI as
"no strong match"), never a fabricated result.

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

> **Run it cold with zero credentials.** Set `AI_PROVIDER=mock` and the app runs the full
> flow — form → API → grounded cards — with **no Gemini key and no Firebase project**
> (auth is bypassed in mock mode). This is the recommended way to review the app and is how
> the tests and the recorded demo run. Only `live` mode needs real credentials.

### 3. Run locally

```bash
npm run dev          # uses whatever AI_PROVIDER is set in .env.local
AI_PROVIDER=mock npm run dev   # force mock mode for a credential-free run
```

### 4. Run tests

```bash
npm test             # unit + integration (Vitest, mock provider)
npm run test:e2e     # Playwright happy path (runs the dev server in mock mode)
npm run typecheck
```

---

## Required Environment Variables

| Variable | Mode | Purpose |
|---|---|---|
| `AI_PROVIDER` | both | `mock` (no credentials) or `live` (real failover chain) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | live | Firebase client config (safe to expose) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | live | Firebase client config |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | live | Firebase client config |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | live | Firebase client config |
| `VERTEX_PROJECT_ID` | live | Vertex AI project (primary provider) |
| `VERTEX_LOCATION` | live | Vertex region, e.g. `europe-west2` |
| `GEMINI_API_KEY` | live | Gemini Developer API key (fallback tier) |
| `AI_REQUEST_TIMEOUT_MS` | live | Provider call timeout (default `30000`; sized for cold-start latency) |
| `AI_MAX_RETRIES` | live | Backoff retries per tier before failing over |
| `FIREBASE_PROJECT_ID` | live | Server-side Firebase Admin (ID-token verification) |

**Keyless in production:** on Firebase App Hosting, Vertex AI and Firebase Admin both
authenticate via the runtime service account (ADC), so the only secret stored in Secret
Manager is `GEMINI_API_KEY`. Locally, Vertex uses `gcloud auth application-default login`.

---

## Reviewing the live app

The deployed app runs in **live mode** — real recommendations via Vertex AI:

**https://membermatch-boundless--membermatch-boundless.europe-west4.hosted.app**

It requires a **Google sign-in** (the real auth gate). If you'd rather review with no
credentials at all, run it locally in mock mode (`AI_PROVIDER=mock npm run dev`) — that path
needs no Firebase project and no AI keys, and exercises the full form → API → grounded-cards
flow.

---

## Demo Flow

1. Sign in
2. Enter a request such as:

   > "I'm retired and looking for local social activities near Brighton."

3. Submit the form
4. View recommended benefits
5. Review reasons, confidence levels, missing information, and the follow-up question

---

## Trade-offs

### Mock catalogue instead of live data

The project uses fictional benefit data to keep the demo bounded, safe, and achievable within the timebox.

### No Firestore persistence in the core version

Firestore recommendation history and member profiles would be useful, but they are not required to demonstrate the core AI workflow.

### No vector database

The catalogue is small enough to pass directly to the model. A retrieval layer would make sense for a larger catalogue.

### Lightweight auth only

Authentication supports the member-facing concept, but full account management is out of scope for this challenge.

### Provider adapter

The AI provider is isolated so the app can switch between Gemini, OpenAI, or Anthropic without rewriting the product logic.

---

## What I Would Improve With More Time

- Save member preferences to Firestore
- Save recommendation history
- Add feedback on recommendation usefulness
- Add an admin catalogue editor
- Add a retrieval layer for larger catalogues
- Add an eval dataset for common member scenarios
- Extend the failover chain with the non-Google third tier (Heroku-hosted inference)
- Broaden the single Playwright happy path into a fuller E2E suite
- Add stronger server-side auth/session checks and CI for tests + lint
- Add analytics for recommendation usage and model validation failures

---

## AI-Assisted Development

This project was built using **Claude Code** (Anthropic's agentic coding CLI) as the primary development tool, supported by a $100 credit provided as part of the challenge.

Claude Code was used as part of the development workflow, not as a replacement for engineering judgement.

It helped with:

- Scoping the challenge and drafting planning documents
- Generating boilerplate and folder structure
- Creating schemas and tests (test-first on the logic and API layers)
- Drafting and iterating on the AI prompt
- Reviewing edge cases
- Improving documentation

**Parallel agents over a frozen contract.** The feature-sliced architecture let the build run
partly in parallel: a shared contract (catalogue, Zod schemas, types, mock provider) was
frozen first, then two Claude Code agents worked concurrently in separate **git worktrees** —
one on the AI pipeline + API route, one on the UI — each building against the frozen contract
without touching it. A coordinating session reviewed both via pull requests and merged. The
one contract gap this surfaced (grounding can drop every recommendation, so the API response
schema must allow an empty list where the model-output schema does not) was resolved centrally
and propagated to both streams.

Key decisions — including scope, architecture, trade-offs, validation strategy, and final code review — were made deliberately and documented before or during implementation.

---

## Notes

This prototype is designed to show how AI can be integrated into a real product workflow in a bounded, explainable, and type-safe way.

The focus is not "AI as a chatbot", but AI as a practical layer that helps transform messy user intent into structured, validated, useful product output.
