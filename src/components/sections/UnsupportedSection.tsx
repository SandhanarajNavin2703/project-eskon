import React from "react";

interface UnsupportedSectionProps {
  type: string;
}

export const UnsupportedSection: React.FC<UnsupportedSectionProps> = ({ type }) => {
  return (
    <section className="bg-red-950/20 border-2 border-dashed border-red-500/30 m-4 rounded-xl p-8 text-center text-red-200">
      <div className="flex flex-col items-center gap-2">
        <svg
          className="h-8 w-8 text-red-400"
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
        <h3 className="text-lg font-bold">Unsupported Section Type</h3>
        <p className="text-sm text-red-300/80">
          The section type <code className="bg-red-950 px-2 py-0.5 rounded font-mono text-red-400">{type}</code> is not registered.
        </p>
      </div>
    </section>
  );
};
