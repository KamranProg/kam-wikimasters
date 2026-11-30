import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import WikiEditor from "@/components/wiki-editor";
import { auth } from "@/lib/auth";
import { getArticleById } from "@/lib/db/articles";
import { canEditArticle, getViewerProfile } from "@/lib/viewer";

interface EditArticlePageProps {
  params: Promise<{
    id: string;
  }>;
}

export const metadata: Metadata = { title: "Edit article" };

// The shell renders instantly; the part that reads URL params streams in.
export default function EditArticlePage({ params }: EditArticlePageProps) {
  return (
    <Suspense>
      <EditorForId params={params} />
    </Suspense>
  );
}

async function EditorForId({ params }: EditArticlePageProps) {
  // Opt into request-time rendering: the session is read from cookies.
  await connection();
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    redirect("/auth/sign-in");
  }

  const { id } = await params;
  const [article, viewer] = await Promise.all([getArticleById(id), getViewerProfile()]);

  // Only the author may open the editor. Everyone else gets a 404, same as a missing id.
  // (updateArticle re-checks ownership in SQL, so this is about UX, not security.)
  if (!article || !canEditArticle(article, viewer)) {
    notFound();
  }

  return (
    <WikiEditor
      isEditing
      articleId={String(article.id)}
      initialTitle={article.title}
      initialContent={article.content}
      initialPublished={article.published}
    />
  );
}
