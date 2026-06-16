# AGENTS.md — Next.js and AI Coding Rules

This file contains extra rules for AI coding agents working in this repository.

---

## Read First

Before writing code, read:

1. `PLAN.md`
2. `ARCHITECTURE.md`
3. `STYLE_GUIDE.md`
4. `CLAUDE.md`
5. This file

Do not implement features outside the agreed scope unless explicitly instructed.

---

## Next.js Rule

Use the project's installed Next.js version and conventions.

If there is uncertainty about App Router APIs, server/client component boundaries, route handlers, or environment variable behaviour, inspect the installed package/docs instead of relying on memory.

Do not assume older Pages Router conventions.

---

## Server / Client Boundary Rules

- AI provider calls must happen server-side only.
- API keys must never be exposed through client components.
- Components using React hooks, Firebase Auth state, browser APIs, or form state must be Client Components.
- Prefer Server Components for static page shells where practical.

---

## Structure Rules (feature-sliced)

- Code lives in feature slices: `src/features/<feature>/`. The first/only feature is
  `recommendations`. Stretch features (history, saved preferences, admin catalogue) are new
  sibling slices, not additions to an existing one.
- Import boundary: `app/` → `features/*` → `components/` + `lib/`. **Features must not import
  each other** — promote anything shared to `lib/` or `components/`.
- Server-only code lives under `features/*/server/**` (and `lib/auth/verify-token`) and must
  never be imported by a client component. The `app/api/recommend/route.ts` handler is the
  only thing that imports the recommendations `server/` modules.
- Don't pre-create empty slices for features that aren't being built.

---

## Environment Variable Rules

- Client-exposed Firebase config must use `NEXT_PUBLIC_` variables.
- AI provider API keys must not use `NEXT_PUBLIC_`.
- `.env.local` must be gitignored.
- `.env.example` should contain placeholder keys only.

---

## AI Output Rules

- Never trust raw model output.
- `JSON.parse` and Zod-validate are separate steps with separate failure handling.
- After Zod passes, **ground the result**: drop any recommendation whose `benefitId`
  is not in the catalogue, and source display `title`/`category` from the catalogue,
  not the model. Zod checks shape, grounding enforces "no invented benefits".
- Wrap the provider call in an `AbortController` timeout.
- On provider `503`/overload, use an exponential-backoff retry (`AI_MAX_RETRIES`). This is a
  distinct path from the single retry for malformed JSON / Zod failure (capacity vs content).
- Frame the user request as data, not instructions, in the prompt (prompt-injection).
- Render model text as plain React children only — never `dangerouslySetInnerHTML`,
  no markdown/HTML renderer on model output.
- Do not show raw JSON to users unless debugging locally.
- Return controlled errors if validation or grounding fails.

## Provider Rules

- `provider.ts` dispatches on `AI_PROVIDER` (`live` | `mock`). `live` runs a failover
  chain: `provider.vertex.ts` (primary) → `provider.gemini.ts` (fallback), both via the
  unified `@google/genai` SDK (`vertexai` mode vs Developer API key).
- Backoff-retry each tier, then fail over to the next; `502` only when the chain is exhausted.
- `provider.mock.ts` must return a schema-valid, catalogue-grounded response so the
  app runs with no credentials. Keep it in sync with the catalogue.
- Verify the Firebase ID token in the `/api/recommend` handler; bypass only when
  `AI_PROVIDER=mock`.

---

## Dependency Rules

Do not add dependencies unless they clearly support the core build.

Allowed dependencies:

- `zod`
- `firebase` (client SDK)
- `firebase-admin` (server-side ID token verification only)
- `@google/genai` (Gemini SDK — unified Developer API + Vertex; the older `@google/generative-ai` is deprecated)
- Testing libraries (`vitest`, `@testing-library/react`, `@playwright/test`)

Avoid:

- State management libraries unless necessary
- Database libraries unless persistence is explicitly added
- Vector DB clients in the core version
- UI libraries that require heavy setup

---

## Scope Guardrails

Do not add these unless explicitly requested after core completion:

- Firestore persistence
- Admin dashboard
- Benefit editor
- User profile settings
- Recommendation history
- Complex chat history
- Role-based permissions
- Full RAG/vector search
- Payment/subscription logic

---

## Quality Rules

- Keep files small.
- Prefer readable names.
- Avoid clever abstractions.
- Keep UI accessible.
- Make the demo path obvious.
- Keep the README accurate as the implementation evolves.

## Testing Rules

Follow the differentiated strategy in `ARCHITECTURE.md` — high coverage where logic lives,
selective coverage on UI, one E2E happy path. Do not chase a coverage number.

- **Test-first** for `features/recommendations/server/**`, `features/recommendations/schema.ts`,
  and the API route: write the failing test against the contract, then implement. This is also
  how generated code is verified.
- Run API and E2E tests against `AI_PROVIDER=mock` so they are deterministic — never hit
  the live model in tests.
- Components: cover behaviour users depend on (validation, the three async states), not
  every prop. Avoid brittle snapshot-heavy tests.
- Exactly one Playwright spec (sign in → submit → grounded cards). No broad E2E suite.
- Do not let the test layer block the vertical slice from reaching end-to-end first.
