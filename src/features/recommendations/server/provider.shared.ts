import { Type } from "@google/genai";

// The provider-independent adapter contract. The rest of the app depends only on
// this signature, never on Gemini SDK details — swapping providers means changing
// an adapter, not the caller.
export interface GenerateCompletionArgs {
  prompt: string;
  signal?: AbortSignal; // caller-supplied timeout (AbortController)
}

// Pushes the model to emit JSON in the exact shape we validate. Vertex and the
// Gemini Developer API share this (same underlying model, different gateway), so
// it lives here rather than being duplicated per tier. confidence is constrained
// to the three allowed values at the schema level.
export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    userIntentSummary: { type: Type.STRING },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          benefitId: { type: Type.STRING },
          title: { type: Type.STRING },
          category: { type: Type.STRING },
          reason: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ["low", "medium", "high"] },
        },
        required: ["benefitId", "title", "category", "reason", "confidence"],
      },
    },
    missingInformation: { type: Type.ARRAY, items: { type: Type.STRING } },
    followUpQuestion: { type: Type.STRING },
  },
  required: ["userIntentSummary", "recommendations", "missingInformation"],
};
