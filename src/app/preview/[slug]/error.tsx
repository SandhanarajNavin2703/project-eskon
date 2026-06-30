"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function PreviewError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("Preview Route Error Boundary caught:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white px-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 shadow-2xl">
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-red-950/50 border border-red-500/30 flex items-center justify-center">
            <AlertCircle size={32} className="text-red-400" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">Failed to Render Preview</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            The page schema could not be loaded or rendered due to a critical error.
          </p>
        </div>

        {error.message && (
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 text-left">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Error Message</h2>
            <code className="text-xs text-red-400 font-mono break-all">{error.message}</code>
          </div>
        )}

        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => reset()}
            className="rounded-full bg-indigo-600 px-6 py-2.5 text-xs font-bold hover:bg-indigo-500 transition-all focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Try Again
          </button>
          <Link
            href="/preview/home"
            className="rounded-full bg-slate-800 border border-slate-700 px-6 py-2.5 text-xs font-bold hover:bg-slate-700 transition-all"
          >
            Return to Safety
          </Link>
        </div>
      </div>
    </main>
  );
}
