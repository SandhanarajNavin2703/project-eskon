import { PageChange, SemVerChangeType } from "./diff";

/**
 * Resolves the highest change level from a list of changes.
 */
export function getHighestChangeType(changes: PageChange[]): SemVerChangeType {
  if (changes.length === 0) return "none";

  let highest: SemVerChangeType = "none";
  const levels: Record<SemVerChangeType, number> = {
    none: 0,
    patch: 1,
    minor: 2,
    major: 3,
  };

  for (const c of changes) {
    if (levels[c.type] > levels[highest]) {
      highest = c.type;
    }
  }

  return highest;
}

/**
 * Calculates the next version string based on current version and change list.
 * This is a pure function.
 */
export function bumpVersion(currentVersion: string, changes: PageChange[]): string {
  const bumpType = getHighestChangeType(changes);
  if (bumpType === "none") return currentVersion;

  const parts = currentVersion.split(".").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) {
    return "1.0.0";
  }

  const [major, minor, patch] = parts;
  if (bumpType === "major") {
    return `${major + 1}.0.0`;
  }
  if (bumpType === "minor") {
    return `${major}.${minor + 1}.0`;
  }
  if (bumpType === "patch") {
    return `${major}.${minor}.${patch + 1}`;
  }

  return currentVersion;
}
