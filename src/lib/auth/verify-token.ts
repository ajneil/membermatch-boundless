// Server-only module: imports firebase-admin, which must never reach the client.
// Enforced by the import boundary (only the route handler imports this).
import { initializeApp, getApps, getApp, cert, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Server-only: verifies a Firebase ID token on /api/recommend so the billable AI
// provider is only called for signed-in members. Never import this from a client
// component. In mock mode the route bypasses this entirely (see route handler).

let app: App | undefined;

function getAdminApp(): App {
  if (app) return app;
  if (getApps().length) {
    app = getApp();
    return app;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Private keys are stored with literal "\n" in env — restore real newlines.
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are not configured");
  }

  app = initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
  return app;
}

export class AuthError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthError";
  }
}

// Pulls the bearer token from an Authorization header and verifies it. Throws
// AuthError on any missing/invalid token; the route maps that to a 401.
export async function verifyRequestToken(authorization: string | null): Promise<string> {
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length).trim()
    : null;
  if (!token) throw new AuthError("Missing bearer token");

  try {
    const decoded = await getAuth(getAdminApp()).verifyIdToken(token);
    return decoded.uid;
  } catch {
    throw new AuthError("Invalid or expired token");
  }
}
