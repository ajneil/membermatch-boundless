import { GoogleGenAI } from "@google/genai";
import { RESPONSE_SCHEMA, type GenerateCompletionArgs } from "./provider.shared";

// Fallback tier. @google/genai against the Gemini Developer API with a Blaze-
// billed key. Used when the Vertex tier is exhausted (503/overload). Same model
// family as Vertex; the gateway and auth differ (API key vs IAM/ADC), and the
// model id is pinned independently for this surface.
const MODEL = "gemini-2.5-flash";

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export async function generateGeminiCompletion(
  args: GenerateCompletionArgs
): Promise<string> {
  const res = await getClient().models.generateContent({
    model: MODEL,
    contents: args.prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
      abortSignal: args.signal,
    },
  });
  const text = res.text;
  if (!text) throw new Error("Gemini returned an empty response");
  return text;
}
