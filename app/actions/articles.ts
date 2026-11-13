"use server";

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export type CreateArticleInput = {
  title: string;
  content: string;
  authorId: string;
  imageUrl?: string;
};

export type UpdateArticleInput = {
  title?: string;
  content?: string;
  imageUrl?: string;
};

export async function createArticle(data: CreateArticleInput) {
  // TODO: Replace with actual database call
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    throw new Error("❌ User not authenticated");
  }

  console.log("✨ createArticle called:", data);
  return { success: true, message: "Article create logged (stub)" };
}

export async function updateArticle(id: string, data: UpdateArticleInput) {
  // TODO: Replace with actual database update
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    throw new Error("❌ User not authenticated");
  }
  const authorId = session.user.id;
  console.log("📝 updateArticle called:", { id, ...data, authorId });
  return { success: true, message: `Article ${id} update logged (stub)` };
}

export async function deleteArticle(id: string) {
  // TODO: Replace with actual database delete
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    throw new Error("❌ User not authenticated");
  }

  console.log("🗑️ deleteArticle called:", { id, authorId: session.user.id });
  return { success: true, message: `Article ${id} delete logged (stub)` };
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
