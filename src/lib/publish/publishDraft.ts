import fs from "fs";
import path from "path";
import { PageDefinition } from "../registry/sectionRegistry";
import { diffPages } from "../semver/diff";
import { bumpVersion, getHighestChangeType } from "../semver/bump";

const RELEASES_DIR = path.join(process.cwd(), "releases");

export interface PublishResult {
  success: boolean;
  version: string;
  isIdempotent: boolean;
  message?: string;
  release?: {
    version: string;
    timestamp: string;
    changelog: string;
    snapshotUrl: string;
  };
  error?: string;
}

/**
 * Orchestrates the publish draft pipeline:
 * RBAC Check -> Diff calculation -> Version Bump -> Write Snapshots.
 * This is fully testable and decoupled from NextRequest/NextResponse wrappers.
 */
export async function publishDraft(
  pageData: PageDefinition,
  role: string
): Promise<PublishResult> {
  // 1. Programmatic RBAC enforcement
  if (role !== "publisher") {
    return {
      success: false,
      version: "0.0.0",
      isIdempotent: false,
      error: "Access Denied: Only users with 'publisher' permissions can version and publish releases.",
    };
  }

  if (!pageData || !pageData.slug) {
    return {
      success: false,
      version: "0.0.0",
      isIdempotent: false,
      error: "Invalid page definition or missing slug parameter.",
    };
  }

  try {
    const slug = pageData.slug;
    const slugDir = path.join(RELEASES_DIR, slug);
    const historyFile = path.join(slugDir, "history.json");

    if (!fs.existsSync(slugDir)) {
      fs.mkdirSync(slugDir, { recursive: true });
    }

    // 2. Get the last release details
    let lastRelease: PageDefinition | null = null;
    let currentVersion = "0.0.0";
    let history: any[] = [];

    if (fs.existsSync(historyFile)) {
      try {
        const historyData = fs.readFileSync(historyFile, "utf-8");
        history = JSON.parse(historyData);
        if (history.length > 0) {
          currentVersion = history[0].version;
          const snapshotPath = path.join(slugDir, `${currentVersion}.json`);
          if (fs.existsSync(snapshotPath)) {
            lastRelease = JSON.parse(fs.readFileSync(snapshotPath, "utf-8"));
          }
        }
      } catch (e) {
        console.error("Failed to read release history", e);
      }
    }

    // 3. Calculate SemVer differences
    const changes = diffPages(lastRelease, pageData);
    const highestChange = getHighestChangeType(changes);

    // 4. Return early if no changes exist (Idempotency check)
    if (highestChange === "none" && lastRelease !== null) {
      return {
        success: true,
        version: currentVersion,
        isIdempotent: true,
        message: "No changes detected. Release is up to date.",
        release: history[0],
      };
    }

    // 5. Compute version bump
    const newVersion = bumpVersion(currentVersion, changes);

    // 6. Write version snapshot file
    const newSnapshotPath = path.join(slugDir, `${newVersion}.json`);
    fs.writeFileSync(newSnapshotPath, JSON.stringify(pageData, null, 2), "utf-8");

    // 7. Write history log file
    const newReleaseRecord = {
      version: newVersion,
      timestamp: new Date().toISOString(),
      changelog: changes.length > 0 ? changes.map((c) => c.description).join("; ") : "Prop or layout adjustments",
      snapshotUrl: `/releases/${slug}/${newVersion}.json`,
    };

    history.unshift(newReleaseRecord);
    fs.writeFileSync(historyFile, JSON.stringify(history, null, 2), "utf-8");

    return {
      success: true,
      version: newVersion,
      isIdempotent: false,
      release: newReleaseRecord,
    };
  } catch (err: any) {
    return {
      success: false,
      version: "0.0.0",
      isIdempotent: false,
      error: err.message || "Failed to compile snapshot release.",
    };
  }
}
