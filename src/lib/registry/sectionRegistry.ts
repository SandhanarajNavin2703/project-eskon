import React from "react";
import { Hero } from "../../components/sections/Hero";
import { FeatureGrid } from "../../components/sections/FeatureGrid";
import { Testimonial } from "../../components/sections/Testimonial";
import { CTA } from "../../components/sections/CTA";
import { UnsupportedSection } from "../../components/sections/UnsupportedSection";

export interface Section {
  id: string;
  type: string;
  props: Record<string, any>;
}

export interface PageDefinition {
  pageId: string;
  slug: string;
  title: string;
  sections: Section[];
}

// Strict map connecting types to their presentation components
export const sectionRegistry: Record<string, React.ComponentType<any>> = {
  hero: Hero,
  featureGrid: FeatureGrid,
  testimonial: Testimonial,
  cta: CTA,
};

/**
 * Returns the corresponding React component for a given section type.
 * If type is unregistered, falls back to UnsupportedSection.
 */
export function getSectionComponent(type: string): React.ComponentType<any> {
  const comp = sectionRegistry[type];
  return comp || UnsupportedSection;
}
