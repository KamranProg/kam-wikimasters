import "server-only";

import { eq } from "drizzle-orm";

import { db } from "./index";
import { userProfiles, type UserProfile } from "./schema";

type SessionUser = {
  id: string;
  name?: string | null;
  image?: string | null;
};

export class ProfileDeletedError extends Error {
  constructor() {
    super("This account has been deleted");
    this.name = "ProfileDeletedError";
  }
}

/** Read-only lookup. Never writes; use for displaying other people's profiles. */
export async function getProfileByAuthId(authId: string): Promise<UserProfile | null> {
  const [profile] = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.authId, authId))
    .limit(1);
  return profile ?? null;
}

/**
 * For the CURRENT, already-authenticated user only (the caller must have verified
 * the session). Creates the profile on first use; safe under concurrent requests.
 */
export async function getOrCreateProfile(user: SessionUser): Promise<UserProfile> {
  let profile = await getProfileByAuthId(user.id);

  if (!profile) {
    await db
      .insert(userProfiles)
      .values({
        authId: user.id,
        // Copied once from Neon Auth; the app owns these fields afterwards.
        displayName: user.name ?? null,
        avatarUrl: user.image ?? null,
      })
      .onConflictDoNothing({ target: userProfiles.authId });
    // Re-select: RETURNING is empty when another request won the race.
    profile = await getProfileByAuthId(user.id);
  }

  if (!profile) throw new Error("Failed to provision user profile");
  if (profile.deletedAt) throw new ProfileDeletedError();
  return profile;
}

/**
 * Account deletion, step 1: wipe personal data and block further writes.
 * Keeps auth_id on purpose so a still-existing auth user stays blocked.
 */
export async function markProfileDeleted(authId: string): Promise<void> {
  await db
    .update(userProfiles)
    .set({ displayName: null, avatarUrl: null, bio: null, deletedAt: new Date().toISOString() })
    .where(eq(userProfiles.authId, authId));
}

/** Step 3, only AFTER the Neon Auth user is confirmed deleted: drop the identity link. */
export async function scrubAuthLink(profileId: string): Promise<void> {
  await db
    .update(userProfiles)
    .set({ authId: `deleted:${profileId}` })
    .where(eq(userProfiles.id, profileId));
}
