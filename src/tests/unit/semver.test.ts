import { diffPages } from "../../lib/semver/diff";
import { bumpVersion, getHighestChangeType } from "../../lib/semver/bump";
import { PageDefinition } from "../../lib/registry/sectionRegistry";

describe("Restructured SemVer Diff & Bump Logic", () => {
  const basePage: PageDefinition = {
    pageId: "test-page-id",
    slug: "test-slug",
    title: "Test Page",
    sections: [
      {
        id: "sec-hero",
        type: "hero",
        props: {
          title: "Initial Hero Title",
          subtitle: "Hero Subtitle",
          ctaText: "Click here",
          ctaUrl: "https://example.com",
        },
      },
      {
        id: "sec-cta",
        type: "cta",
        props: {
          title: "CTA Title",
          buttonLabel: "Go",
          buttonUrl: "https://example.com",
        },
      },
    ],
  };

  test("Initial release yields a major version update", () => {
    const changes = diffPages(null, basePage);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("major");
    expect(changes[0].description).toBe("Initial release");
  });

  test("Identical configurations yield no changes", () => {
    const cloned = JSON.parse(JSON.stringify(basePage));
    const changes = diffPages(basePage, cloned);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("none");
    expect(changes.length).toBe(0);
  });

  test("Modifying props values results in a patch level bump", () => {
    const modified: PageDefinition = JSON.parse(JSON.stringify(basePage));
    modified.sections[0].props.subtitle = "Changed subtitle";

    const changes = diffPages(basePage, modified);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("patch");
    expect(changes[0].description).toContain("prop 'subtitle' changed");
  });

  test("Adding sections yields a minor level bump", () => {
    const modified: PageDefinition = JSON.parse(JSON.stringify(basePage));
    modified.sections.push({
      id: "sec-test",
      type: "testimonial",
      props: {
        quote: "Excellent work!",
        author: "Chief Editor",
      },
    });

    const changes = diffPages(basePage, modified);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("minor");
    expect(changes[0].description).toContain("Added new section");
  });

  test("Removing sections yields a major level bump", () => {
    const modified: PageDefinition = JSON.parse(JSON.stringify(basePage));
    modified.sections.pop();

    const changes = diffPages(basePage, modified);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("major");
    expect(changes[0].description).toContain("was removed");
  });

  test("Reordering layout structures yields a minor level bump", () => {
    const modified: PageDefinition = JSON.parse(JSON.stringify(basePage));
    const [first, second] = modified.sections;
    modified.sections = [second, first];

    const changes = diffPages(basePage, modified);
    const highest = getHighestChangeType(changes);
    expect(highest).toBe("minor");
  });

  test("Deterministic version increments are mathematically correct", () => {
    expect(bumpVersion("1.0.0", [{ type: "patch", description: "text" }])).toBe("1.0.1");
    expect(bumpVersion("1.0.0", [{ type: "minor", description: "add" }])).toBe("1.1.0");
    expect(bumpVersion("1.2.3", [{ type: "major", description: "remove" }])).toBe("2.0.0");
  });
});
