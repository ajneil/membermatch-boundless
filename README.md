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
| AI provider | Gemini Flash (via provider adapter) |
| Validation | Zod |
| Styling | Tailwind CSS |
| Testing | Vitest + React Testing Library |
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

Gemini Flash was chosen as the runtime AI provider for this project because:

- **Low latency and cost** — well-suited for a short-context recommendation task where response time matters
- **Strong structured output support** — handles JSON-mode responses reliably, which pairs well with the Zod validation layer
- **Easy setup** — straightforward API key configuration with no complex SDK overhead
- **Swappable** — the provider adapter means switching to OpenAI or Anthropic requires changing only the adapter file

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
User input
  ↓
Frontend form
  ↓
POST /api/recommend
  ↓
Request validation
  ↓
Mock catalogue loaded server-side
  ↓
Prompt builder
  ↓
AI provider adapter
  ↓
Model response parsed
  ↓
Zod validation
  ↓
Recommendation cards rendered
```

Provider-specific AI code is isolated behind a small adapter so the app can swap between Gemini, OpenAI, or Anthropic with minimal changes.

---

## Schema Validation

The model output is not trusted directly.

The expected response is validated using Zod:

```ts
const AiRecommendationSchema = z.object({
  userIntentSummary: z.string(),
  recommendations: z.array(
    z.object({
      benefitId: z.string(),
      title: z.string(),
      category: z.string(),
      reason: z.string(),
      confidence: z.enum(["low", "medium", "high"]),
    })
  ),
  missingInformation: z.array(z.string()),
  followUpQuestion: z.string().optional(),
});
```

This means valid JSON is not enough. The response must match the application contract before being shown to the user.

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

Then fill in your values:

```env
# Firebase client config
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# AI provider
GEMINI_API_KEY=
```

### 3. Run locally

```bash
npm run dev
```

### 4. Run tests

```bash
npm test
```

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
- Add Playwright e2e coverage
- Add rate limiting and stronger server-side auth checks
- Add analytics for recommendation usage and model validation failures

---

## AI-Assisted Development

This project was built using **Claude Code** (Anthropic's agentic coding CLI) as the primary development tool, supported by a $100 credit provided as part of the challenge.

Claude Code was used as part of the development workflow, not as a replacement for engineering judgement.

It helped with:

- Scoping the challenge and drafting planning documents
- Generating boilerplate and folder structure
- Creating schemas and tests
- Drafting and iterating on the AI prompt
- Reviewing edge cases
- Improving documentation

Key decisions — including scope, architecture, trade-offs, validation strategy, and final code review — were made deliberately and documented before or during implementation.

---

## Notes

This prototype is designed to show how AI can be integrated into a real product workflow in a bounded, explainable, and type-safe way.

The focus is not "AI as a chatbot", but AI as a practical layer that helps transform messy user intent into structured, validated, useful product output.
