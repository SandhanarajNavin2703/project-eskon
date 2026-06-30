import { NextRequest } from "next/server";

export type UserRole = "viewer" | "editor" | "publisher";

/**
 * Checks if the request contains publisher permissions in its cookies.
 * This is used as a security guard directly inside API route handlers.
 */
export function isPublisher(request: NextRequest): boolean {
  const role = request.cookies.get("eshkon_role")?.value || "viewer";
  return role === "publisher";
}

/**
 * Checks if the request has editing permissions.
 */
export function isEditor(request: NextRequest): boolean {
  const role = request.cookies.get("eshkon_role")?.value || "viewer";
  return role === "editor" || role === "publisher";
}
