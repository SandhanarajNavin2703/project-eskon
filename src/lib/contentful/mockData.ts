import { PageDefinition } from "../registry/sectionRegistry";

export const mockPages: Record<string, PageDefinition> = {
  home: {
    pageId: "mock-home-id",
    slug: "home",
    title: "Welcome to Eshkon Studio",
    sections: [
      {
        id: "sec-hero-1",
        type: "hero",
        props: {
          title: "Experience the Future of Digital Content Production",
          subtitle: "Publish faster, design custom pages, and secure them with role-based policies.",
          ctaText: "Open the Studio",
          ctaUrl: "/studio/home",
        },
      },
      {
        id: "sec-features-1",
        type: "featureGrid",
        props: {
          title: "Engineered for Enterprise Performance",
          features: [
            {
              title: "Contentful Core API",
              description: "Connect to drafts or published states via isolated, typed client configurations.",
            },
            {
              title: "Redux State Controls",
              description: "Perform real-time WYSIWYG-lite adjustments that persist across page reloads safely.",
            },
            {
              title: "Semantic Versioning",
              description: "Publish snapshots using deterministic diff generation to manage major, minor, and patch releases.",
            },
          ],
        },
      },
      {
        id: "sec-testimonial-1",
        type: "testimonial",
        props: {
          quote: "Eshkon Studio revolutionized our marketing operations. Changing landing pages now takes seconds, not development sprints.",
          author: "Sarah Jenkins",
          authorRole: "Head of Marketing at Acme Corp",
        },
      },
      {
        id: "sec-cta-1",
        type: "cta",
        props: {
          title: "Ready to launch your page?",
          text: "Switch to publisher mode, review the SemVer changes, and push your release instantly.",
          buttonLabel: "Get Started Now",
          buttonUrl: "/studio/home",
        },
      },
    ],
  },
};
