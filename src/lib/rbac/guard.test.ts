import { isPublisher, isEditor } from "./guard";
import { NextRequest } from "next/server";

// Helper to mock NextRequest with a specific cookie value
function mockRequestWithRole(role: string | undefined): NextRequest {
  const req = new NextRequest("http://localhost:3000/api/publish");
  if (role) {
    req.cookies.set("eshkon_role", role);
  }
  return req;
}

describe("RBAC Guard Security Checks", () => {
  test("isPublisher identifies and permits publisher role", () => {
    const req = mockRequestWithRole("publisher");
    expect(isPublisher(req)).toBe(true);
  });

  test("isPublisher rejects editor role", () => {
    const req = mockRequestWithRole("editor");
    expect(isPublisher(req)).toBe(false);
  });

  test("isPublisher rejects viewer role", () => {
    const req = mockRequestWithRole("viewer");
    expect(isPublisher(req)).toBe(false);
  });

  test("isPublisher defaults to viewer and rejects missing cookie", () => {
    const req = mockRequestWithRole(undefined);
    expect(isPublisher(req)).toBe(false);
  });

  test("isEditor permits editor role", () => {
    const req = mockRequestWithRole("editor");
    expect(isEditor(req)).toBe(true);
  });

  test("isEditor permits publisher role", () => {
    const req = mockRequestWithRole("publisher");
    expect(isEditor(req)).toBe(true);
  });

  test("isEditor rejects viewer role", () => {
    const req = mockRequestWithRole("viewer");
    expect(isEditor(req)).toBe(false);
  });
});
