# CLAUDE.md — Project Conventions for MemberMatch AI

This file defines the conventions, architecture decisions, and working preferences for this project.

Claude Code should follow these guidelines in every interaction unless explicitly instructed otherwise.

See also:

- `PLAN.md` — scope, priorities, timing, and what not to build
- `ARCHITECTURE.md` — data flow, folder structure, API design, and AI architecture
- `STYLE_GUIDE.md` — visual design, UX, accessibility, and tone
- `REFLECTION.md` — trade-offs and AI usage notes to complete during/after implementation

---

## Project Summary

Build **MemberMatch AI**, a small full-stack technical challenge app.

The app helps a signed-in member describe what they want from their membership in plain English, then recommends relevant benefits, events, or offers from a small mock catalogue using AI.

The project should demonstrate:

- Senior TypeScript judgement
- Full-stack fundamentals
- Clean architecture
- Practical AI usage
- Schema validation
- Product thinking
- Good UX
- Clear trade-offs
- Responsible use of AI-assisted development

This is a 6–8 hour technical challenge. Do not overbuild.

---

## Hard Priority

The core vertical slice is:

```txt
signed-in user / lightweight auth
  → member request form
  → POST /api/recommend
  → mock benefits catalogue
  → AI provider adapter (Gemini Flash)
  → schema-shaped model output
  → Zod validation
  → recommendation cards
```

Everything else is secondary.

If time becomes tight, prioritise the AI recommendation workflow over auth polish, persistence, or extra features.

---

## What To Build First

Build in this order:

1. Project setup and folder structure
2. Zod schemas and mock catalogue
3. Prompt builder and AI provider adapter
4. API route with validation
5. Recommendation form and results UI
6. Firebase Auth shell
7. Loading, error, and empty states
8. Basic tests
9. README / reflection / demo polish

Do not start with Firestore, dashboard features, admin tools, or complex styling.

---

## Stack

- **Framework:** Next.js App Router
- **Language:** TypeScript
- **Auth:** Firebase Auth, lightweight only
- **AI:** Gemini Flash via provider adapter
- **Validation:** Zod
- **Styling:** Tailwind CSS
- **Testing:** Vitest + React Testing Library
- **Deployment:** Firebase App Hosting
- **Persistence:** Not required for core version

---

## Domain Context

This app is inspired by a Boundless-style membership organisation serving current and retired civil service / public sector workers.

The real domain includes:

- Membership benefits
- Discounts
- Days out
- Events
- Local groups
- Travel and leisure
- Family activities
- Community
- Public-sector identity
- Retired and working members

Important: this app must not copy Boundless branding or claim to use live Boundless data. Use a fictional/mock catalogue.

---

## Product Behaviour

Users should be able to enter requests like:

- "I'm retired and looking for local social activities."
- "I want affordable days out with my grandchildren."
- "I work in the NHS and want travel discounts."
- "I'm looking for wellbeing activities and weekend ideas."

The app should return:

- User intent summary
- Recommended benefits
- Reasons for each recommendation
- Confidence level for each recommendation
- Missing information
- Suggested follow-up question

---

## AI Rules

The AI should be used to interpret natural language and produce structured, bounded recommendations.

The AI must not:

- Invent benefits outside the catalogue
- Claim to access live data
- Return unstructured prose only
- Make official membership claims
- Make legal, financial, medical, or safety-critical advice
- Be trusted without validation

All AI output must be validated server-side with Zod.

If validation fails:

- Retry once if simple to implement, or
- Return a controlled error/fallback state

Never expose raw model output or provider stack traces to the user.

---

## Provider Adapter Rule

Do not call the Gemini SDK directly from route handlers. Use a thin adapter:

```ts
export async function generateRecommendationCompletion(args: {
  prompt: string;
}): Promise<string> {
  // Gemini Flash implementation
}
```

This keeps the app swappable if the provider needs to change.

---

## Schema Rule

Define schemas in `src/features/recommendations/schema.ts` and infer types from them.

Use Zod for:

- Incoming API request validation
- AI response validation
- Type inference

Do not duplicate TypeScript interfaces manually where `z.infer` can be used.

---

## Folder Structure

**Feature-sliced** (Bulletproof-React style) — see `ARCHITECTURE.md` for the full tree and
rationale. Each feature owns its UI, client API, server logic, and tests; shared concerns
live in `components/` and `lib/`. One feature ships now (`recommendations`); stretch features
slot in as siblings.

```txt
src/
  app/                          # routing only; api/recommend/route.ts delegates to the feature
  features/
    recommendations/
      components/               # RecommendationForm, RecommendationResults, BenefitCard
      api/                      # client fetch to /api/recommend
      server/                   # provider(.vertex/.gemini/.mock), recommend, prompt, grounding, catalogue
      schema.ts                 # Zod request + AI response schemas
      types.ts                  # z.infer types
      tests/
  components/                   # shared UI: AppShell, AuthGate, EmptyState, ErrorMessage
  lib/                          # shared: auth (firebase-client, useAuth, verify-token), http (rate-limit)
```

Import boundary: `app/` → `features/*` → `components/` + `lib/`. Features must not import each
other. Server-only modules (`features/*/server/**`, `lib/auth/verify-token`) must never be
imported by client components. Prefer small files and clear names; avoid catch-all utils.

---

## Rendering Strategy

- Default to Server Components where possible.
- Use Client Components for form state, auth state, and interactive recommendation UI.
- API keys and AI calls must remain server-side.
- Do not expose model provider secrets to the client.

---

## State Management

Use local React state for:

- Form values
- Loading state
- Error state
- Recommendation response

Do not add Zustand or another state library unless the state clearly becomes cross-cutting.

---

## Auth Working Rules

Firebase Auth is included as a lightweight member sign-in layer.

Keep auth simple:

- Sign in / sign out
- Show signed-in state
- Gate the recommendation form

Do not build:

- Roles
- Admin users
- Complex dashboards
- Firestore rules
- Password reset custom flows
- Profile management screens

Auth should support the product concept, not dominate the submission.

---

## Persistence Rules

Do not add Firestore in the first implementation pass.

Persistence is a stretch goal only after:

- Core AI recommendation flow works
- UI is polished
- Tests pass
- README is drafted

---

## Testing Philosophy

Use a **differentiated strategy** (full detail in `ARCHITECTURE.md`): test-first/TDD on the
logic layers, selective component tests, one Playwright happy path. Coverage where it
matters, not a coverage percentage.

- **Test-first** for `features/recommendations/server/**` (provider, prompt, grounding,
  recommend pipeline), `features/recommendations/schema.ts`, and the API route. Write the
  failing test against the contract, then implement — this also holds AI-generated code to
  its contract.
- **Selective component tests** (RTL): form validation, results render, the loading/empty/
  error states. Avoid brittle, snapshot-heavy tests.
- **One E2E** (Playwright): sign in → submit → grounded cards, run with `AI_PROVIDER=mock`
  so it is deterministic and key-free.

Core cases that must exist:

- Valid AI recommendation payload passes schema validation
- Invalid confidence value fails validation
- Missing required field fails validation
- Grounding drops an unknown `benefitId` and keeps valid ones
- Prompt builder includes the catalogue and the "do not invent benefits" instruction
- Mock provider output passes schema + grounding
- API route returns correct status for auth / rate-limit / bad input / provider failure

Get the vertical slice working end-to-end (mock mode) before broadening tests — do not let
the test layer block a finished slice.

---

## UX Rules

Follow `STYLE_GUIDE.md`.

The app should feel:

- Warm
- Clear
- Helpful
- Trustworthy
- Accessible
- Suitable for a broad member audience

Avoid:

- Dark AI dashboard style
- Generic chatbot-only UI
- Direct copying of Boundless branding
- Overly technical copy
- Overconfident AI claims

---

## README Requirements

The README must include:

1. Project overview
2. Problem being solved
3. Target users
4. Tech stack
5. How AI is used
6. Why Gemini Flash was chosen
7. Architecture overview
8. How schema validation works
9. How to run locally
10. Required environment variables
11. Trade-offs
12. What would be improved with more time
13. How AI tools were used during development

Be explicit and honest. The README is part of the submission quality.

---

## AI-Assisted Development Rules

Use Claude Code for acceleration, but do not let implementation drift.

Good uses:

- Scaffold files
- Generate tests
- Implement focused components
- Review schemas
- Draft README sections
- Suggest edge cases

Bad uses:

- Making broad architecture changes without approval
- Adding dependencies without need
- Expanding scope beyond `PLAN.md`
- Adding Firestore/auth complexity before the core flow works
- Rewriting unrelated files

Before making a significant architectural change, state the reason and ask for confirmation.

---

## Development Rules

- Keep changes small and focused.
- Prefer explicit over clever.
- Use TypeScript strictly.
- Do not add unnecessary abstractions.
- Do not add dependencies unless justified.
- Keep UI accessible.
- Keep the app demoable at all times.
- Do not create a sprawling product.
- A finished vertical slice beats a half-finished platform.

---

## Interview Positioning

This project should demonstrate that the developer understands AI as part of a product system, not just a chatbot.

Core message:

> AI is used to interpret messy natural-language member needs and turn them into validated, structured, explainable recommendations. The app keeps the model bounded by a catalogue, validates output with Zod, and makes the result understandable to the user.
