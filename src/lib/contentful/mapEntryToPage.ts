import { Entry } from "contentful";
import { validatePage, ValidatedPage } from "../schema/pageSchema";
import { z } from "zod";

/**
 * Transforms a raw Contentful Entry into a strictly validated Page layout.
 * Leverages the schema validation layer and ensures no unvalidated nodes reach the UI.
 */
export function mapEntryToPage(entry: Entry<any>): { success: true; data: ValidatedPage } | { success: false; error: z.ZodError } {
  const fields = entry.fields || {};
  
  // Format the raw entry data matching our internal Page structure
  const rawSections = (fields.sections as any[]) || [];
  const sections = rawSections.map((sec: any) => {
    // If it's a nested entry payload
    if (sec.sys && sec.fields) {
      return {
        id: sec.sys.id,
        type: sec.sys.contentType.sys.id,
        props: sec.fields,
      };
    }
    // Fallback if raw JSON object
    return {
      id: sec.id || Math.random().toString(36).substring(7),
      type: sec.type || "unknown",
      props: sec.props || {},
    };
  });

  const rawPageData = {
    pageId: entry.sys.id,
    slug: fields.slug || "",
    title: fields.title || "",
    sections: sections,
  };

  // Run the page schema validator
  return validatePage(rawPageData);
}
