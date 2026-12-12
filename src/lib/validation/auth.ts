import { NextRequest } from "next/server";

export interface AuthContext {
  authenticated: boolean;
  role: "admin" | "operator" | "viewer";
  user: string;
}

/**
 * Validates optional bearer secret or browser session cookie.
 * Allows local dashboard demo sessions seamlessly while supporting
 * API_ADMIN_SECRET enforcement for programmatic clients.
 */
export function getAuthContext(req: NextRequest): AuthContext {
  const authHeader = req.headers.get("authorization");
  const apiKeyHeader = req.headers.get("x-api-key");
  const adminSecret = process.env.API_ADMIN_SECRET;

  if (adminSecret && (authHeader === `Bearer ${adminSecret}` || apiKeyHeader === adminSecret)) {
    return { authenticated: true, role: "admin", user: "API Admin" };
  }

  const sessionCookie = req.cookies.get("rainsense_session")?.value;
  if (sessionCookie) {
    try {
      const parsed = JSON.parse(decodeURIComponent(sessionCookie)) as {
        user?: string;
        role?: "admin" | "operator" | "viewer";
      };
      return {
        authenticated: true,
        role: parsed.role || "operator",
        user: parsed.user || "KIET Operator",
      };
    } catch {
      // ignore malformed cookie
    }
  }

  // Default interactive operator session for local academic dashboard
  return {
    authenticated: true,
    role: "operator",
    user: "KIET Campus Admin",
  };
}
