import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AccountView } from "@neondatabase/auth/react/ui";
import { accountViewPaths } from "@neondatabase/auth/react/ui/server";

const paths: string[] = Object.values(accountViewPaths);

export function generateStaticParams() {
  return paths.map((path) => ({ path }));
}

export const metadata: Metadata = { title: "Account" };

type Params = Promise<{ path: string }>;

// Target of the UserButton's "Settings" link (/account/settings).
export default function AccountPage({ params }: { params: Params }) {
  return (
    <main className="container mx-auto p-6">
      <Suspense>
        <AccountViewForPath params={params} />
      </Suspense>
    </main>
  );
}

async function AccountViewForPath({ params }: { params: Params }) {
  const { path } = await params;

  if (!paths.includes(path)) {
    notFound();
  }

  return <AccountView path={path} />;
}
