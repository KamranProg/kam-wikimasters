"use server";

import { auth } from "@/lib/auth";
import { getOrCreateProfile } from "@/lib/db/profiles";

/**
 * Creates the application profile for the signed-in user if it doesn't exist yet.
 * Called right after sign-in / sign-up. The identity comes from the server-side
 * session, never from the client. Best-effort: it never throws, because a failure
 * here must not block signing in (requireProfile() in the article actions is the
 * fallback and will create the profile on the first write).
 */
export async function ensureProfile(): Promise<{ ok: boolean }> {
  try {
    const { data: session } = await auth.getSession();
    if (!session?.user) return { ok: false };

    await getOrCreateProfile(session.user);
    return { ok: true };
  } catch (err) {
    console.error("ensureProfile failed:", err);
    return { ok: false };
  }
}
