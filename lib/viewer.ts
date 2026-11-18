import "server-only";

import { auth } from "@/lib/auth";
import type { ArticleWithAuthor } from "@/lib/db/articles";
import { getProfileByAuthId } from "@/lib/db/profiles";
import type { UserProfile } from "@/lib/db/schema";

/**
 * The signed-in viewer's application profile, or null (signed out, no profile yet,
 * or deleted). Read-only: viewing a page must never create a profile.
 */
export async function getViewerProfile(): Promise<UserProfile | null> {
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;

  const profile = await getProfileByAuthId(session.user.id);
  return profile && !profile.deletedAt ? profile : null;
}

export function canEditArticle(article: ArticleWithAuthor, viewer: UserProfile | null): boolean {
  return viewer !== null && viewer.id === article.authorId;
}

/** Drafts are visible to their author only. */
export function canViewArticle(article: ArticleWithAuthor, viewer: UserProfile | null): boolean {
  return article.published || canEditArticle(article, viewer);
}
