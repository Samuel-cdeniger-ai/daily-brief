/**
 * Auth helpers — session cookie validation
 */

import { cookies } from "next/headers";

export const SESSION_COOKIE = "brief_session";
export const SESSION_SECRET = process.env.BRIEF_SESSION_SECRET || "changeme";
export const SESSION_VALUE = "authenticated_clay_2026";

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE);
  return session?.value === `${SESSION_VALUE}.${SESSION_SECRET}`;
}

export function makeSessionToken(): string {
  return `${SESSION_VALUE}.${SESSION_SECRET}`;
}
