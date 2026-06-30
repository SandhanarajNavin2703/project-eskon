import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  
  // Extract the simulated role cookie (default to 'viewer' if not set)
  const role = request.cookies.get("eshkon_role")?.value || "viewer";

  // 1. Studio Access Protection: Viewers are not allowed in the Studio editor
  if (url.pathname.startsWith("/studio")) {
    if (role === "viewer") {
      // Re-route to the matching preview page with a query parameter informing them of the block
      const slug = url.pathname.split("/")[2] || "home";
      url.pathname = `/preview/${slug}`;
      url.searchParams.set("rbac_denied", "true");
      return NextResponse.redirect(url);
    }
  }

  // 2. Publish Endpoint Protection: Only publishers can hit publish api
  if (url.pathname.startsWith("/api/publish")) {
    if (role !== "publisher") {
      return new NextResponse(
        JSON.stringify({
          success: false,
          error: "Access Denied: Only users with 'publisher' permissions can version and publish releases.",
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
    }
  }

  return NextResponse.next();
}

// Config to specify exactly which paths the proxy runs on
export const config = {
  matcher: ["/studio/:path*", "/api/publish/:path*"],
};
export default proxy;
