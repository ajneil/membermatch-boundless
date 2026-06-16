import { GoogleGenAI } from "@google/genai";
import { RESPONSE_SCHEMA, type GenerateCompletionArgs } from "./provider.shared";

// Primary tier. @google/genai in vertexai mode, keyless via Application Default
// Credentials (gcloud ADC locally; the App Hosting runtime service account in
// prod). Vertex has higher, more reliable capacity than the Developer API.
//
// Model id is pinned here for the Vertex surface — the same Gemini Flash model is
// served by both gateways, but model id strings/region availability can differ
// between surfaces, so each adapter owns its own name.
const MODEL = "gemini-2.5-flash";

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  if (!client) {
    const project = process.env.VERTEX_PROJECT_ID;
    if (!project) throw new Error("VERTEX_PROJECT_ID is not set");
    const location = process.env.VERTEX_LOCATION ?? "europe-west2";
    client = new GoogleGenAI({ vertexai: true, project, location });
  }
  return client;
}

export async function generateVertexCompletion(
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
  if (!text) throw new Error("Vertex returned an empty response");
  return text;
}
