"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getOrCreateProfile } from "@/lib/db/profiles";
import { articles } from "@/lib/db/schema";
import {
  createArticleSchema,
  updateArticleSchema,
  type CreateArticleValues,
  type UpdateArticleValues,
} from "@/lib/schemas/article";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function requireProfile() {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    throw new Error("❌ User not authenticated");
  }
  return getOrCreateProfile(session.user);
}

function parseId(id: string): number {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid article id");
  }
  return parsed;
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "article";
}

/** True only when the slug unique constraint failed (the driver may wrap the error in `cause`). */
function isSlugCollision(err: unknown): boolean {
  const e = err as {
    code?: string;
    constraint?: string;
    cause?: { code?: string; constraint?: string };
  };
  const pg = e?.cause ?? e;
  return pg?.code === "23505" && pg?.constraint === "articles_slug_unique";
}

const MAX_SLUG_ATTEMPTS = 5;

export async function createArticle(input: CreateArticleValues) {
  const data = createArticleSchema.parse(input);
  const profile = await requireProfile();
  const base = slugify(data.title);

  // First try the clean slug; on a collision retry with a random suffix.
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${crypto.randomUUID().slice(0, 6)}`;
    try {
      const [created] = await db
        .insert(articles)
        .values({
          title: data.title,
          content: data.content,
          imageUrl: data.imageUrl ?? null,
          published: data.published, // undefined -> database default (draft)
          slug,
          authorId: profile.id,
        })
        .returning({ id: articles.id });

      // Refresh the client router cache for the list page.
      revalidatePath("/");
      return { success: true, id: created.id, message: "Article created" };
    } catch (err) {
      if (!isSlugCollision(err)) throw err;
    }
  }
  throw new Error("Could not generate a unique slug, please try again");
}

export async function updateArticle(id: string, input: UpdateArticleValues) {
  const data = updateArticleSchema.parse(input);
  if (Object.keys(data).length === 0) {
    throw new Error("Nothing to update");
  }
  const profile = await requireProfile();
  const articleId = parseId(id);

  // Ownership is enforced in the WHERE clause so the check and write are atomic.
  const updated = await db
    .update(articles)
    .set(data)
    .where(and(eq(articles.id, articleId), eq(articles.authorId, profile.id)))
    .returning({ id: articles.id });

  if (updated.length === 0) {
    throw new Error("Article not found or you are not the author");
  }
  revalidatePath("/");
  revalidatePath(`/wiki/${articleId}`);
  return { success: true, message: `Article ${id} updated` };
}

export async function deleteArticle(id: string) {
  const profile = await requireProfile();
  const articleId = parseId(id);

  const deleted = await db
    .delete(articles)
    .where(and(eq(articles.id, articleId), eq(articles.authorId, profile.id)))
    .returning({ id: articles.id });

  if (deleted.length === 0) {
    throw new Error("Article not found or you are not the author");
  }
  revalidatePath("/");
  revalidatePath(`/wiki/${articleId}`);
  return { success: true, message: `Article ${id} deleted` };
}

// Form-friendly server action: accepts FormData from a client form and calls deleteArticle
export async function deleteArticleForm(formData: FormData): Promise<void> {
  const id = formData.get("id");
  if (typeof id !== "string" || !id) {
    throw new Error("Missing article id");
  }

  await deleteArticle(id);
  // After deleting, redirect the user back to the homepage.
  redirect("/");
}
