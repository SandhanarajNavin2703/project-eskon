import React from "react";
import { getPageBySlug } from "../../../lib/contentful/contentfulClient";
import { SectionRenderer } from "../../../components/sections/SectionRenderer";
import Link from "next/link";

interface PreviewPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    rbac_denied?: string;
    is_draft?: string;
  }>;
}

export default async function PreviewPage({ params, searchParams }: PreviewPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  
  const slug = resolvedParams.slug;
  const isDraft = resolvedSearchParams.is_draft === "true";
  const rbacDenied = resolvedSearchParams.rbac_denied === "true";

  const page = await getPageBySlug(slug, isDraft);

  if (!page) {
    return (
      <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-4">
        <h1 className="text-3xl font-extrabold mb-4">404 - Page Not Found</h1>
        <p className="text-slate-400 mb-8">We couldn't find a page definition for slug: <code className="bg-slate-900 px-2 py-0.5 rounded text-indigo-400">{slug}</code></p>
        <Link 
          href="/preview/home" 
          className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold hover:bg-indigo-500 focus-visible:ring-4 focus-visible:ring-indigo-500/50"
        >
          Return to Home Preview
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">
      {/* Top Banner with controls */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <span>{page.title}</span>
            <span className="text-xs bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-700 text-indigo-300">
              Preview Mode
            </span>
          </h1>
          <p className="text-xs text-slate-400">Slug: /{page.slug}</p>
        </div>
        
        <nav className="flex items-center gap-4">
          <Link
            href={`/studio/${slug}`}
            className="rounded-full bg-slate-800 border border-slate-700 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Enter Studio Editor
          </Link>
        </nav>
      </header>

      {rbacDenied && (
        <div 
          className="bg-red-950/40 border-b border-red-500/30 text-red-200 px-6 py-3 text-sm text-center font-medium flex flex-wrap items-center justify-center gap-x-2 gap-y-1"
          role="alert"
        >
          <span>Access Denied: Your account role is set to <strong>Viewer</strong>. You do not have permissions to access the Studio.</span>
          <Link href="/" className="underline text-indigo-400 hover:text-indigo-300 font-bold">
            Switch Profile
          </Link>
        </div>
      )}

      {/* Landing Page Content */}
      <div className="flex-grow">
        <SectionRenderer sections={page.sections} />
      </div>
    </main>
  );
}
