import type { Metadata } from "next";

import WikiEditor from "@/components/wiki-editor";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const metadata: Metadata = { title: "New article" };

export default async function NewArticlePage() {
  await connection();
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  return <WikiEditor isEditing={false} />;
}
