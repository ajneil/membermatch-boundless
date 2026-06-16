# STYLE_GUIDE.md — MemberMatch AI

This file defines the visual language, tone, and component conventions for MemberMatch AI.

The style should feel appropriate for a friendly UK membership organisation serving a broad audience, including working public-sector employees, families, and retired members.

The app should be inspired by the kind of problem Boundless solves, but it must not copy Boundless branding exactly.

---

## Design Goals

The UI should feel:

- **Warm** — approachable and human
- **Trustworthy** — clear and calm, never gimmicky
- **Helpful** — focused on guiding the member to useful benefits
- **Accessible** — readable for a broad age range
- **Modern** — polished enough for a technical challenge, not over-designed
- **Member-first** — practical value over AI novelty

---

## Product Feel

This is not a cyber/AI dashboard. It is a helpful membership assistant.

Good emotional direction:

> "Tell us what you're looking for, and we'll help you find benefits that suit you."

Avoid making the app feel like:

- A finance app
- A crypto product
- A corporate admin dashboard
- A generic chatbot wrapper
- A dark-mode AI tool
- A direct clone of the real Boundless website

---

## Colour Direction

Use a palette closely inspired by Boundless. The real Boundless site uses red as its primary brand colour, dark teal for headings and key UI elements, and cool blue-grey tones for surfaces — not warm off-white or blue.

Do not copy Boundless branding exactly, but the palette should feel immediately familiar to anyone who knows the site.

Recommended CSS tokens:

```css
:root {
  --color-background: #F5F8FB;       /* cool blue-grey page background */
  --color-surface: #FFFFFF;
  --color-surface-soft: #EBF1FA;     /* Boundless light blue-grey surface */
  --color-surface-muted: #EFF4F6;    /* slightly warmer surface variant */
  --color-primary: #E5202E;          /* Boundless-inspired red — primary CTA */
  --color-primary-dark: #B8181F;     /* darker red for hover states */
  --color-secondary: #36535F;        /* dark teal — headings, nav, key text */
  --color-secondary-light: #4F6873;  /* lighter teal for secondary elements */
  --color-link: #2B5FA6;             /* blue for links */
  --color-success: #2E7D5B;
  --color-warning: #B86B00;
  --color-error: #CC1B27;
  --color-text-primary: #090E10;     /* near-black body text */
  --color-text-secondary: #687E87;   /* muted teal-grey */
  --color-border: #DFECEA;
  --color-border-soft: #E8EFF6;
}
```

### Usage rules

- Use cool blue-grey for the page background — not warm off-white.
- Use white or `--color-surface-soft` for cards and content areas.
- Use red (`--color-primary`) for primary CTAs and key action buttons.
- Use dark teal (`--color-secondary`) for headings and nav elements.
- Use pill-shaped buttons (border-radius ~28–32px) — Boundless uses very rounded CTAs.
- Avoid warm orange as a primary accent — it is not part of the Boundless palette.
- Avoid harsh black, neon colours, and dark full-page backgrounds.

---

## Typography

| Role | Style |
|---|---|
| Hero heading | Clear, friendly sans-serif, bold, not overly condensed |
| Section headings | Medium-bold, short, sentence case |
| Body | Highly readable sans-serif, 16px preferred |
| Labels | Clear and explicit, not tiny |
| Metadata / tags | Small but readable, minimum 13–14px |

Suggested font families:

- Inter
- DM Sans
- System UI stack

### Rules

- Do not use tiny typography.
- Prefer sentence case over all-caps.
- Keep headings benefit-led and short.
- Body copy should be plain English.

---

## Layout Rules

- Use a centred max-width layout for the main interaction.
- Keep the landing/form area focused and uncluttered.
- Use generous whitespace.
- Use stacked cards on mobile.
- Avoid dense dashboards or complex tables.
- One main action per view.

Suggested page structure:

```txt
Header / signed-in member state
Hero intro
Recommendation form
Loading or error state
Recommendation results
Reflection / explanation footer
```

---

## Component Style

### Buttons

- Pill-shaped — use `border-radius: 28px` to match Boundless's very rounded CTA style
- Strong contrast
- Clear action labels
- Primary button uses `--color-primary` (red) with white text
- Secondary/outline button uses `--color-secondary` (dark teal) or transparent with border
- Hover state should be visible (darken with `--color-primary-dark`)
- Disabled state should be obvious

Good labels:

- "Find my matches"
- "Refine recommendations"
- "Try another request"

Avoid vague labels:

- "Submit"
- "Go"
- "AI magic"

---

### Cards

Recommendation cards should include:

- Benefit title
- Category tag
- Confidence label
- Reason for match
- Optional supporting tags

Card rules:

- Rounded corners
- Light border
- Soft shadow only if subtle
- Comfortable internal padding
- Reasons should be readable and concise

---

### Forms

The form should be simple and friendly.

Fields:

- Main request textarea
- Optional life stage selector
- Optional interest chips / checkboxes
- Optional location field

Form rules:

- Use explicit labels.
- Add helper text for the main textarea.
- Show validation errors close to fields.
- Avoid overly long forms.
- The user should understand the task in under 10 seconds.

Example helper text:

> "Describe what you'd like to get out of your membership — for example, family days out, travel savings, social events, or wellbeing support."

---

### Loading State

Loading copy should set expectations without overselling AI.

Good examples:

- "Finding relevant benefits…"
- "Matching your request to the catalogue…"
- "Checking which options look most useful…"

Avoid:

- "Our AI is thinking deeply…"
- "Generating your perfect answer…"
- Anything that implies certainty or magic

---

### Error State

Error messages should be calm and practical.

Example:

> "Sorry, we couldn't create recommendations just now. Please try again in a moment."

Do not expose raw provider errors or stack traces.

---

### Empty State

If no recommendations are available, offer a way forward.

Example:

> "We couldn't find a strong match from the current catalogue. Try adding a little more detail, such as your location, interests, or who the activity is for."

---

## Tone of Voice

All UI copy should be:

- Friendly
- Clear
- Practical
- Supportive
- Non-technical
- Honest about limitations

Good phrases:

- "Here are a few benefits that may suit you"
- "Why this matched"
- "What would help us improve this?"
- "Based on the details you shared"

Avoid:

- "The AI has decided"
- "Perfect match"
- "Guaranteed savings"
- "Official Boundless recommendation"
- "We know you'll love this"

---

## AI Transparency

The UI should make the AI role understandable without jargon.

Recommended small note near results:

> "These suggestions are generated from a small demo catalogue and should be treated as a prototype, not live membership advice."

---

## Accessibility Rules

- All form fields must have labels.
- Buttons must have descriptive text.
- Colour cannot be the only indicator of status.
- Confidence tags should include text.
- Maintain good colour contrast.
- Use semantic HTML where possible.
- Loading states should be announced or visibly clear.

---

## What to Avoid

| Avoid | Instead |
|---|---|
| Directly copying real Boundless branding | Use original, adjacent membership-inspired styling |
| Dark AI dashboard aesthetic | Warm, light, friendly member-service UI |
| Generic chatbot-only interface | Focused recommendation workflow |
| Huge forms | Progressive, optional context |
| Overconfident AI claims | Explainable suggestions with confidence |
| Dense benefit tables | Simple cards with reasons |
| Raw JSON in user-facing UI | Human-readable recommendations |
