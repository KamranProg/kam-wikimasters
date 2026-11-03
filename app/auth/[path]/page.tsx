import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuthView } from "@neondatabase/auth/react/ui";
import { authViewPaths } from "@neondatabase/auth/react/ui/server";

const paths: string[] = Object.values(authViewPaths);

export function generateStaticParams() {
  return paths.map((path) => ({ path }));
}

type Params = Promise<{ path: string }>;

// The page shell renders instantly; only the part that reads URL params streams in.
export default function AuthPage({ params }: { params: Params }) {
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
      <Suspense>
        <AuthViewForPath params={params} />
      </Suspense>
    </main>
  );
}

async function AuthViewForPath({ params }: { params: Params }) {
  const { path } = await params;

  // Only the views AuthView knows about (sign-in, sign-up, forgot-password, ...) are valid.
  if (!paths.includes(path)) {
    notFound();
  }

  return <AuthView path={path} />;
}
