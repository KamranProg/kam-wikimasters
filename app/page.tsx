import { Suspense } from "react";
import { connection } from "next/server";

import { WikiCard } from "@/components/wiki-card";
import { listPublishedArticles } from "@/lib/db/articles";

export default function Home() {
  return (
    <div>
      <main className="max-w-2xl mx-auto mt-10 flex flex-col gap-6">
        {/* The shell renders instantly; the database read streams in. */}
        <Suspense fallback={<p className="text-muted-foreground">Loading articles…</p>}>
          <ArticleList />
        </Suspense>
      </main>
    </div>
  );
}

async function ArticleList() {
  // Opt into request-time rendering: articles change at runtime.
  await connection();
  const items = await listPublishedArticles();

  if (items.length === 0) {
    return <p className="text-muted-foreground">No articles yet.</p>;
  }

  return items.map((item) => (
    <WikiCard
      key={item.id}
      title={item.title}
      author={item.authorName}
      date={new Date(item.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })}
      summary={item.summary}
      href={`/wiki/${item.id}`}
    />
  ));
}
