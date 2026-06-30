import React from "react";
import { getSectionComponent } from "../../lib/registry/sectionRegistry";
import { SectionErrorBoundary } from "./SectionErrorBoundary";

interface SectionRendererProps {
  sections: any[];
}

export const SectionRenderer: React.FC<SectionRendererProps> = ({ sections }) => {
  if (!sections || !Array.isArray(sections)) {
    return (
      <div className="text-center py-12 text-slate-400">
        No sections to display.
      </div>
    );
  }

  return (
    <>
      {sections.map((section) => {
        const { id, type, props, hasValidationError, validationErrorMsg, isUnsupported } = section;
        const Component = getSectionComponent(type);

        if (isUnsupported) {
          const Unsupported = getSectionComponent("unsupported"); // fallback UnsupportedSection component
          return <Unsupported key={id} type={type} />;
        }

        if (hasValidationError) {
          return (
            <section
              key={id}
              className="bg-yellow-950/20 border-2 border-dashed border-yellow-500/30 m-4 rounded-xl p-8 text-center text-yellow-200"
            >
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
                <h3 className="text-lg font-bold">Invalid Section Configuration</h3>
                <p className="text-sm text-yellow-300/80">
                  Section <code className="bg-yellow-950 px-2 py-0.5 rounded font-mono text-yellow-400">{type}</code> failed schema validation.
                </p>
                <details className="mt-2 text-xs text-left max-w-md bg-yellow-950/50 p-2 rounded overflow-auto border border-yellow-800">
                  <summary className="cursor-pointer font-semibold mb-1">Validation Errors</summary>
                  <pre className="whitespace-pre-wrap font-mono text-yellow-355">
                    {validationErrorMsg || "Schema constraints violated."}
                  </pre>
                </details>
              </div>
            </section>
          );
        }

        return (
          <SectionErrorBoundary key={id} sectionId={id} sectionType={type}>
            <Component {...props} />
          </SectionErrorBoundary>
        );
      })}
    </>
  );
};
