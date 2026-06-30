import { z } from "zod";

// Prop Schema for Hero Section
export const HeroPropsSchema = z.object({
  title: z.string().min(1, "Hero Title is required"),
  subtitle: z.string().optional().default(""),
  ctaText: z.string().optional().default(""),
  ctaUrl: z.string().optional().default(""),
});

// Prop Schema for Feature Grid Section
export const FeatureGridPropsSchema = z.object({
  title: z.string().min(1, "Grid Title is required"),
  features: z
    .array(
      z.object({
        title: z.string().min(1, "Feature Title is required"),
        description: z.string().min(1, "Feature Description is required"),
      })
    )
    .default([]),
});

// Prop Schema for Testimonial Section
export const TestimonialPropsSchema = z.object({
  quote: z.string().min(1, "Quote is required"),
  author: z.string().min(1, "Author is required"),
  authorRole: z.string().optional().default(""),
});

// Prop Schema for CTA Section
export const CTAPropsSchema = z.object({
  title: z.string().min(1, "CTA Title is required"),
  text: z.string().optional().default(""),
  buttonLabel: z.string().min(1, "Button Label is required"),
  buttonUrl: z.string().url("Must be a valid URL"),
});

// Discriminated union of section schemas
export const SectionSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string(),
    type: z.literal("hero"),
    props: HeroPropsSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal("featureGrid"),
    props: FeatureGridPropsSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal("testimonial"),
    props: TestimonialPropsSchema,
  }),
  z.object({
    id: z.string(),
    type: z.literal("cta"),
    props: CTAPropsSchema,
  }),
]);

// Master Page Schema
export const PageSchema = z.object({
  pageId: z.string(),
  slug: z.string().min(1, "Slug is required"),
  title: z.string().min(1, "Page title is required"),
  sections: z.array(z.unknown()), // validated later or via loose object
});

export type ValidatedPage = z.infer<typeof PageSchema> & {
  sections: Array<z.infer<typeof SectionSchema> | { id: string; type: string; props: Record<string, any>; isUnsupported?: boolean }>;
};

/**
 * Validates raw page data against the schema.
 * Never throws an uncaught error. Returns a structured typed result.
 */
export function validatePage(data: unknown): { success: true; data: ValidatedPage } | { success: false; error: z.ZodError } {
  const pageResult = PageSchema.safeParse(data);
  if (!pageResult.success) {
    return { success: false, error: pageResult.error };
  }

  const rawPage = pageResult.data;
  const rawSections = (data as any).sections || [];
  
  const validatedSections: any[] = [];
  const errors: z.ZodIssue[] = [];

  for (const rawSec of rawSections) {
    // Check if type is one of our registered ones
    if (rawSec && typeof rawSec === "object" && "type" in rawSec && ["hero", "featureGrid", "testimonial", "cta"].includes(rawSec.type)) {
      const secResult = SectionSchema.safeParse(rawSec);
      if (secResult.success) {
        validatedSections.push(secResult.data);
      } else {
        // Record validation failure but don't crash
        errors.push(...secResult.error.issues);
        validatedSections.push({
          id: rawSec.id || Math.random().toString(36).substring(7),
          type: rawSec.type,
          props: rawSec.props || {},
          hasValidationError: true,
          validationErrorMsg: secResult.error.message,
        });
      }
    } else if (rawSec && typeof rawSec === "object") {
      // Unknown section type: tag it as unsupported
      validatedSections.push({
        id: rawSec.id || Math.random().toString(36).substring(7),
        type: rawSec.type || "unknown",
        props: rawSec.props || {},
        isUnsupported: true,
      });
    }
  }

  if (errors.length > 0) {
    return {
      success: false,
      error: new z.ZodError(errors),
    };
  }

  return {
    success: true,
    data: {
      ...rawPage,
      sections: validatedSections,
    },
  };
}
