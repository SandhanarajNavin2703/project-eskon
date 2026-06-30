import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PageDefinition } from "../../../lib/registry/sectionRegistry";
import { publishDraft } from "../../../lib/publish/publishDraft";

const RELEASES_DIR = path.join(process.cwd(), "releases");

export async function GET(request: NextRequest) {
  // Return releases history for a slug
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return NextResponse.json({ success: false, error: "Missing slug parameter" }, { status: 400 });
  }

  const historyFile = path.join(RELEASES_DIR, slug, "history.json");
  if (!fs.existsSync(historyFile)) {
    return NextResponse.json({ success: true, releases: [] });
  }

  try {
    const data = fs.readFileSync(historyFile, "utf-8");
    const releases = JSON.parse(data);
    return NextResponse.json({ success: true, releases });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to read history" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const pageData = (await request.json()) as PageDefinition;
    
    // Extract role from cookies
    const role = request.cookies.get("eshkon_role")?.value || "viewer";

    // Delegate to the publish orchestrator
    const result = await publishDraft(pageData, role);

    if (!result.success) {
      const status = result.error?.includes("Access Denied") ? 403 : 400;
      return NextResponse.json({ success: false, error: result.error }, { status });
    }

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
