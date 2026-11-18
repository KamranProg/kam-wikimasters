import "server-only";

import { desc, eq, sql } from "drizzle-orm";

import { db } from "./index";
import { articles, userProfiles } from "./schema";

export type ArticleWithAuthor = {
  id: number;
  title: string;
  content: string;
  imageUrl: string | null;
  published: boolean;
  createdAt: string;
  /** user_profiles.id of the author (not the Neon Auth id). */
  authorId: string;
  authorName: string;
};

export type ArticleListItem = {
  id: number;
  title: string;
  summary: string;
  createdAt: string;
  authorName: string;
};

function authorName(profile: { displayName: string | null; deletedAt: string | null }): string {
  if (profile.deletedAt) return "Deleted user";
  return profile.displayName ?? "Anonymous";
}

/** Postgres returns "2026-11-17 17:14:24+00"; browsers (Safari) parse ISO 8601 reliably. */
function toIso(timestamp: string): string {
  return new Date(timestamp).toISOString();
}

/** Plain-text teaser from markdown: good enough for a card, not a full parser. */
function summarize(markdown: string, max = 200): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_#>[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > max ? `${plain.slice(0, max).trimEnd()}…` : plain;
}

/** Published articles only, newest first. Drafts never appear in lists. */
export async function listPublishedArticles(): Promise<ArticleListItem[]> {
  const rows = await db
    .select({
      id: articles.id,
      title: articles.title,
      // Only the start of the content is needed for the teaser.
      excerpt: sql<string>`left(${articles.content}, 600)`,
      createdAt: articles.createdAt,
      displayName: userProfiles.displayName,
      deletedAt: userProfiles.deletedAt,
    })
    .from(articles)
    .innerJoin(userProfiles, eq(articles.authorId, userProfiles.id))
    .where(eq(articles.published, true))
    .orderBy(desc(articles.createdAt), desc(articles.id));

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    summary: summarize(row.excerpt),
    createdAt: toIso(row.createdAt),
    authorName: authorName(row),
  }));
}

/**
 * Returns the article regardless of published state. The CALLER decides who may see
 * a draft (see canViewArticle in lib/viewer.ts). Returns null for a missing or
 * malformed id.
 */
export async function getArticleById(id: string): Promise<ArticleWithAuthor | null> {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  const [row] = await db
    .select({
      id: articles.id,
      title: articles.title,
      content: articles.content,
      imageUrl: articles.imageUrl,
      published: articles.published,
      createdAt: articles.createdAt,
      authorId: articles.authorId,
      displayName: userProfiles.displayName,
      deletedAt: userProfiles.deletedAt,
    })
    .from(articles)
    .innerJoin(userProfiles, eq(articles.authorId, userProfiles.id))
    .where(eq(articles.id, numericId))
    .limit(1);

  if (!row) return null;

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    imageUrl: row.imageUrl,
    published: row.published,
    createdAt: toIso(row.createdAt),
    authorId: row.authorId,
    authorName: authorName(row),
  };
}
