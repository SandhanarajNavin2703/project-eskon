"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
  sectionId: string;
  sectionType: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class SectionErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Error rendering section [${this.props.sectionId}] of type [${this.props.sectionType}]:`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <section className="bg-yellow-950/20 border-2 border-dashed border-yellow-500/30 m-4 rounded-xl p-8 text-center text-yellow-200">
          <div className="flex flex-col items-center gap-2">
            <svg
              className="h-8 w-8 text-yellow-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="text-lg font-bold">Section Rendering Error</h3>
            <p className="text-sm text-yellow-300/80">
              An error occurred rendering section <code className="bg-yellow-950 px-2 py-0.5 rounded font-mono text-yellow-400">{this.props.sectionType}</code>.
            </p>
            <details className="mt-2 text-xs text-left max-w-md bg-yellow-950/50 p-2 rounded overflow-auto border border-yellow-800">
              <summary className="cursor-pointer font-semibold mb-1">Details</summary>
              <pre className="whitespace-pre-wrap">{this.state.error?.message || "Unknown error"}</pre>
            </details>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
