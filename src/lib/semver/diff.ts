import { PageDefinition, sectionRegistry } from "../registry/sectionRegistry";

export type SemVerChangeType = "major" | "minor" | "patch" | "none";

export interface PageChange {
  type: SemVerChangeType;
  description: string;
}

/**
 * Compares two PageDefinitions and outputs a list of changes.
 * This is a pure function.
 */
export function diffPages(
  oldPage: PageDefinition | null,
  newPage: PageDefinition
): PageChange[] {
  if (!oldPage) {
    return [{ type: "major", description: "Initial release" }];
  }

  const changes: PageChange[] = [];
  const oldSections = oldPage.sections || [];
  const newSections = newPage.sections || [];

  const oldSectionsMap = new Map(oldSections.map((s) => [s.id, s]));
  const newSectionsMap = new Map(newSections.map((s) => [s.id, s]));

  // 1. Check for removals (Major)
  for (const oldSec of oldSections) {
    if (!newSectionsMap.has(oldSec.id)) {
      changes.push({
        type: "major",
        description: `Section [${oldSec.id}] of type '${oldSec.type}' was removed`,
      });
    }
  }

  // 2. Check for additions (Minor) or type changes (Major)
  for (const newSec of newSections) {
    const oldSec = oldSectionsMap.get(newSec.id);
    if (!oldSec) {
      changes.push({
        type: "minor",
        description: `Added new section [${newSec.id}] of type '${newSec.type}'`,
      });
    } else if (oldSec.type !== newSec.type) {
      changes.push({
        type: "major",
        description: `Section [${newSec.id}] changed type from '${oldSec.type}' to '${newSec.type}'`,
      });
    }
  }

  // 3. Check for reordering (Minor)
  const oldIds = oldSections.map((s) => s.id).filter(id => newSectionsMap.has(id));
  const newIds = newSections.map((s) => s.id).filter(id => oldSectionsMap.has(id));
  
  let orderChanged = false;
  for (let i = 0; i < oldIds.length; i++) {
    if (oldIds[i] !== newIds[i]) {
      orderChanged = true;
      break;
    }
  }
  if (orderChanged) {
    changes.push({ type: "minor", description: "Sections reordered" });
  }

  // 4. Check for properties updates (Patch or Major if breaking a required field)
  for (const newSec of newSections) {
    const oldSec = oldSectionsMap.get(newSec.id);
    if (oldSec && oldSec.type === newSec.type) {
      // Find what type schema fields we have in registry to verify optional vs required
      // Since schema layers are optional or structured, we checks updates
      const oldProps = oldSec.props || {};
      const newProps = newSec.props || {};

      const allKeys = new Set([...Object.keys(oldProps), ...Object.keys(newProps)]);
      for (const key of allKeys) {
        const oldValue = oldProps[key];
        const newValue = newProps[key];

        if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
          // If a required field is deleted/set to empty string, it's major
          if (newValue === undefined || newValue === "") {
            changes.push({
              type: "major",
              description: `Section [${newSec.id}] lost required prop '${key}'`,
            });
          } else {
            changes.push({
              type: "patch",
              description: `Section [${newSec.id}] prop '${key}' changed`,
            });
          }
        }
      }
    }
  }

  return changes;
}
