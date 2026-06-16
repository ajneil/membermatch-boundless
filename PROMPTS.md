# PROMPTS.md — Claude Code build prompts for MemberMatch AI

A sequenced set of prompts for building MemberMatch AI with Claude Code. Each prompt
is self-contained but assumes the planning docs (`PLAN.md`, `ARCHITECTURE.md`,
`STYLE_GUIDE.md`, `CLAUDE.md`, `AGENTS.md`) are present and should be followed.

**How to use:** run them in order, one per message. Review the diff after each before
moving on. Keep each prompt to a single phase — don't let a later phase start until the
current one type-checks and (where relevant) its tests pass. Start a fresh context between
big phases if the conversation gets long.

**Golden rule for every prompt:** "Stay within the scope in PLAN.md and AGENTS.md. Do not
add dependencies, persistence, or features that weren't asked for. If you hit an
architectural decision not covered by the docs, stop and ask."

---

## How this build was actually run (parallel via git worktrees)

The phases below are written sequentially, but the build was run **partly in parallel** to
match the feature-sliced architecture. The order was:

1. **Phase 0** (setup) on `main`.
2. **Contract freeze** on `main`: the data/contract half of Phase 1 — `catalogue.ts`,
   `schema.ts`, `types.ts`, and `server/provider.mock.ts` (+ contract tests) — committed
   first so both parallel streams build against one agreed shape. This is the dependency
   that makes parallelism safe.
3. **Two parallel streams**, each a `git worktree` off the freeze commit, each driven by its
   own Claude Code agent:
   - `feature/ai-pipeline` → rest of **Phase 1** (`prompt.ts`, `grounding.ts`, live
     providers) + **Phase 2** (API route).
   - `feature/recommendations-ui` → **Phases 3–4** (form, results, async states), built
     against the frozen schema/types and the mock provider.
4. **Convergence** back on `main`: merge both branches, then **Phase 5** (auth), **Phase 6**
   (component tests + one Playwright E2E in mock mode), **Phase 7** (deploy), **Phase 8**
   (README/reflection).

The phase prompts are unchanged — parallelism only re-slices Phase 1 at the freeze line and
runs the independent UI and pipeline phases concurrently. Each worktree agent is told to
**import the frozen contract, not redefine it**. A single-agent run can still follow the
phases straight through, top to bottom.

---

## Phase 0 — Setup, env, and a proven deploy

> Initialise a Next.js (App Router) + TypeScript project in this repo, following the
> folder structure in `ARCHITECTURE.md`. Use Tailwind CSS, and install only the
> dependencies allowed in `AGENTS.md` (`zod`, `firebase`, `firebase-admin`,
> `@google/genai`, `vitest`, `@testing-library/react`, `@playwright/test`). Set up
> Vitest with a sample passing test, Playwright with `playwright.config.ts` (baseURL on the
> dev server, an `e2e/` dir) and a trivial passing spec, ESLint + Prettier, an `.nvmrc`
> pinning the Node version, and wire `package.json` scripts: `dev`, `build`, `test`,
> `test:e2e`, `typecheck`, `lint`. Read `.env.example`
> and create the env loading approach (do not commit `.env.local`). Add a minimal
> `app/page.tsx` that renders a "MemberMatch AI" hero so `npm run dev` shows something.
> Do not build any feature logic yet. Confirm `npm run build`, `npm run typecheck`, and
> `npm test` all pass, and tell me the exact commands you ran.

**Do yourself, outside Claude Code (highest-risk, non-codegen):**
- Create the Firebase/GCP project, enable Auth (email/password or Google), grab the client config.
- **Enable the Vertex AI API**, run `gcloud auth application-default login` for local ADC,
  and confirm a trivial Vertex Gemini Flash call returns text. Grant the App Hosting runtime
  service account `roles/aiplatform.user` (needed for keyless Vertex in prod).
- Get a Gemini Developer API key (Blaze) for the fallback tier and confirm it works too.
- Do a throwaway Firebase App Hosting deploy of the hello-world page **now**, so deploy
  config is proven while you still have buffer. Don't leave deploy to the end.

---

## Phase 1 — Schemas, catalogue, prompt, provider adapter

> Work **test-first** per the testing strategy in `ARCHITECTURE.md`: for `schema.ts`,
> `prompt.ts`, and `grounding.ts`, write the failing Vitest tests against the contract
> first, then implement until green. Implement the data and AI core, following
> `ARCHITECTURE.md` exactly, inside the `features/recommendations/` slice (feature-sliced
> layout — keep server-only code under `server/` and never import it from client components).
> Create:
> 1. `features/recommendations/server/catalogue.ts` (+ types) — a fictional mock catalogue of
>    ~12–15 benefits across the categories in the docs. Not Boundless data. Each item: `id`,
>    `title`, `category`, `description`, `audience[]`, `tags[]`.
> 2. `features/recommendations/schema.ts` — the Zod `AiRecommendationSchema` and the request
>    schema from `ARCHITECTURE.md`, with `types.ts` inferring via `z.infer`; do not hand-write
>    duplicate interfaces.
> 3. `features/recommendations/server/prompt.ts` — a deterministic, testable prompt builder.
>    It must embed the catalogue, the required JSON shape, the confidence rules, the "do not
>    invent benefits" rule, and must frame the user request as DATA wrapped in delimiters that
>    the model must not treat as instructions (prompt-injection defence).
> 4. `features/recommendations/server/provider.ts` dispatching on `AI_PROVIDER`
>    (`live` | `mock`). `live` runs a failover chain: `provider.vertex.ts` (primary,
>    `@google/genai` in `vertexai` mode via ADC) → `provider.gemini.ts` (fallback, Developer
>    API key) on `503`/overload, with a backoff retry per tier. Both use
>    `responseMimeType: application/json` + `responseSchema` and accept an `AbortSignal`.
>    `provider.mock.ts` returns a canned, schema-valid response built from real catalogue IDs
>    — runnable with no credentials.
> 5. `features/recommendations/server/grounding.ts` — given a parsed AI response, drop any
>    recommendation whose `benefitId` is not in the catalogue, and overwrite `title`/`category`
>    from the catalogue so display data never comes from the model.
> Keep files small. Cover these test-first: valid payload passes schema; invalid confidence
> fails; missing field fails; prompt includes the catalogue, the "do not invent benefits"
> rule, and frames the user request as data not instructions; grounding drops an unknown
> `benefitId` and keeps valid ones; mock provider output passes schema + grounding. Don't
> write the API route or UI yet.

---

## Phase 2 — API route: validate → timeout → parse → Zod → ground → auth

> Work **test-first**: write `tests/api-recommend.test.ts` and `tests/recommend.test.ts`
> first (using `AI_PROVIDER=mock`), asserting the status codes and the grounded happy path,
> then implement until green. Implement `app/api/recommend/route.ts` following the
> Responsibilities and Error handling tables in `ARCHITECTURE.md`, in this order:
> 1. Verify the Firebase ID token via `lib/auth/verify-token.ts` (using `firebase-admin`).
>    Bypass the check only when `AI_PROVIDER=mock`. Return `401` on failure.
> 2. Apply `lib/http/rate-limit.ts` (simple in-memory limiter) → `429` when exceeded.
> 3. Validate the request body with the Zod request schema → `400` on failure.
> 4. Build the prompt, call the provider with an `AbortController` timeout
>    (`AI_REQUEST_TIMEOUT_MS`) → `502` on timeout/unavailable. On a `503`/overload
>    response, retry with exponential backoff + jitter (`AI_MAX_RETRIES`, 2–3 attempts)
>    before falling back to `502` — keep this distinct from the parse/Zod retry below.
> 5. `JSON.parse` (its own try/catch, separate from Zod), then Zod-validate. On either
>    failure, retry once; if it still fails, return a safe `502` fallback. Never put raw
>    model text or provider stack traces in the response.
> 6. Run grounding. If everything is dropped, return a `200` empty-state payload.
> Add `features/recommendations/server/recommend.ts` as the high-level function the route calls (build → call →
> parse → validate → ground), so the route handler stays thin. Keep all secrets server-side.

---

## Phase 3 — Form and results UI

> Build the recommendation UI as Client Components where interactivity is needed, following
> `STYLE_GUIDE.md` (Boundless-inspired palette, pill buttons, warm/trustworthy tone, full
> accessibility — labels on every field, text on confidence tags, no colour-only status).
> Create `RecommendationForm` (request textarea with helper text + optional life-stage,
> interests, location), and `RecommendationResults` + `BenefitCard` rendering intent
> summary, cards (title, category, confidence, reason), missing information, and the
> follow-up question. Wire it to `POST /api/recommend` with local React state only (no
> state library). Render all model text as plain React children — no
> `dangerouslySetInnerHTML`, no markdown renderer. Include the "demo catalogue, not live
> advice" transparency note near results.

---

## Phase 4 — Loading, empty, and error states

> Add the three async states from `STYLE_GUIDE.md`: a loading state with reassuring,
> non-overselling copy; an `EmptyState` for when grounding leaves no matches (offer a way
> forward); and an `ErrorMessage` for `4xx/5xx` and network failures with calm copy that
> never exposes provider internals. Make sure loading is announced/visibly clear for
> accessibility and the primary action is disabled while in flight.

---

## Phase 5 — Auth shell

> Add the lightweight Firebase Auth layer per `ARCHITECTURE.md`: `lib/auth/firebase-client.ts`,
> a `useAuth` hook, an `AuthGate` that protects the recommendation experience, a simple
> `login` page, and signed-in/sign-out UI in the `AppShell`. Send the ID token with the
> `/api/recommend` request so the server check from Phase 2 works. Do NOT build roles,
> profiles, password-reset flows, or dashboards. Confirm the mock-mode bypass still lets
> the app run with no Firebase config.

---

## Phase 6 — Component tests + one E2E

> The logic and API tests already exist (written test-first in Phases 1–2). Now fill the
> remaining two layers from `ARCHITECTURE.md`'s testing strategy:
> 1. **Selective RTL component tests** — form validation (rejects too-short input), results
>    render (cards show title/category/confidence/reason), and the error and empty states.
>    Cover behaviour a user depends on, not every prop. No brittle snapshot-heavy tests.
> 2. **One Playwright spec** `e2e/recommend.spec.ts`, run with `AI_PROVIDER=mock` so it is
>    deterministic and needs no keys: sign in → enter a request → submit → assert grounded
>    recommendation cards appear. Happy path only — do not build a broader E2E suite.
> Confirm `npm test`, `npm run test:e2e`, and `npm run typecheck` all pass. Check overall:
> `features/recommendations/server/**`, `features/recommendations/schema.ts`, and the API route should be near-complete on coverage;
> don't chase a number elsewhere.

---

## Phase 7 — Deploy

> Finalise the Firebase App Hosting deployment (config was proven in Phase 0). Wire the
> server-side config: `AI_PROVIDER=live`, `VERTEX_PROJECT_ID`/`VERTEX_LOCATION`,
> `GEMINI_API_KEY` (fallback secret), and Firebase Admin creds. Vertex auth is keyless via
> the runtime service account — confirm it has `roles/aiplatform.user`. Redeploy and confirm
> the live app completes a real recommendation end-to-end (and that a forced Vertex failure
> falls over to Gemini). Report the live URL and anything that needed manual console steps.

---

## Phase 8 — README, reflection, demo

> Write the `README.md` covering all 13 required sections from `CLAUDE.md` — overview,
> problem, users, stack, how AI is used, why Gemini Flash, architecture, **how schema
> validation AND catalogue grounding work**, how to run locally (call out `AI_PROVIDER=mock`
> for zero-credential runs), required env vars, trade-offs, future improvements, and how
> Claude Code was used. Under "why Gemini Flash", cover the access decision: Vertex primary →
> Gemini Developer API fallback, chosen because the Developer API overloaded (`503`) even on
> Blaze and Vertex-primary resolved it; note mock mode for the demo and Heroku-hosted
> inference as the production third fallback tier. Then fill in the "Final Reflection Notes"
> in `REFLECTION.md` from what actually happened during the build. Be honest about trade-offs
> and where AI output needed correction.

> **Demo:** record the Loom walkthrough with `AI_PROVIDER=mock` so it is deterministic and
> immune to provider overload/`503`s. State on camera (and in the README) that the demo runs
> in mock mode and that live mode calls real Gemini with backoff + graceful fallback.

---

## Cross-cutting prompts (use anytime)

- **Review:** "Review the current diff against `AGENTS.md` and `ARCHITECTURE.md`. Flag any
  place secrets could leak client-side, model output is trusted without grounding, scope has
  crept, or a dependency was added unnecessarily."
- **Tighten scope:** "This is drifting beyond PLAN.md. List what you added that wasn't asked
  for and propose removing it."
- **Verify a phase:** use `/verify` or "run the app in mock mode and confirm the full
  recommendation flow works, then show me."
