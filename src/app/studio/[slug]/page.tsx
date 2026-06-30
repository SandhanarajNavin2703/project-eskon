import React from "react";
import { getPageBySlug } from "../../../lib/contentful/contentfulClient";
import StudioLayout from "../../../components/studio/StudioLayout";
import Link from "next/link";

interface StudioPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function StudioPage({ params }: StudioPageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const page = await getPageBySlug(slug, true);

  if (!page) {
    return (
      <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-4">
        <h1 className="text-3xl font-extrabold mb-4">404 - Page Not Found</h1>
        <p className="text-slate-400 mb-8">
          We couldn't load page details for slug:{" "}
          <code className="bg-slate-900 px-2 py-0.5 rounded text-indigo-400">{slug}</code>
        </p>
        <Link
          href="/preview/home"
          className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold hover:bg-indigo-500"
        >
          Return to Preview
        </Link>
      </main>
    );
  }

  return <StudioLayout initialPage={page} />;
}
