import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import WikiArticleViewer from "@/components/wiki-article-viewer";
import { getArticleById } from "@/lib/db/articles";
import { canEditArticle, canViewArticle, getViewerProfile } from "@/lib/viewer";

interface ViewArticlePageProps {
  params: Promise<{
    id: string;
  }>;
}

// Same visibility rule as the page: a draft's title never reaches anyone but its author.
export async function generateMetadata({ params }: ViewArticlePageProps): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const [article, viewer] = await Promise.all([getArticleById(id), getViewerProfile()]);

  if (!article || !canViewArticle(article, viewer)) {
    return { title: "Article not found" };
  }
  return { title: article.title };
}

// The shell renders instantly; the part that reads URL params streams in.
export default function ViewArticlePage({ params }: ViewArticlePageProps) {
  return (
    <Suspense>
      <ArticleForId params={params} />
    </Suspense>
  );
}

async function ArticleForId({ params }: ViewArticlePageProps) {
  // Opt into request-time rendering: the session (cookies) decides who sees drafts.
  await connection();
  const { id } = await params;

  const [article, viewer] = await Promise.all([getArticleById(id), getViewerProfile()]);

  // Missing articles and other people's drafts look identical: 404, no leak.
  if (!article || !canViewArticle(article, viewer)) {
    notFound();
  }

  return (
    <WikiArticleViewer
      article={{
        id: article.id,
        title: article.title,
        content: article.content,
        author: article.authorName,
        createdAt: article.createdAt,
        imageUrl: article.imageUrl,
        published: article.published,
      }}
      canEdit={canEditArticle(article, viewer)}
    />
  );
}
