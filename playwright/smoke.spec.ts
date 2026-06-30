// @ts-nocheck
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "fs";
import path from "path";

test.describe("Page Studio E2E Smoke & A11y Tests", () => {
  test("Preview page renders core elements and matches accessibility thresholds", async ({ page }) => {
    // 1. Visit the home preview route
    await page.goto("http://localhost:3000/preview/home");

    // 2. Validate essential document outlines
    await expect(page.locator("h1")).toContainText("Welcome to Eskon Studio");
    
    // Check for CTA link
    const ctaButton = page.locator("a", { hasText: "Get Started Now" });
    await expect(ctaButton).toBeVisible();

    // 3. Accessibility Scan (Axe Core)
    const results = await new AxeBuilder({ page }).analyze();

    // Write accessibilty scan results as an artifact
    const reportPath = path.join(process.cwd(), "a11y-report.json");
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2), "utf-8");

    // Enforce WCAG rules by asserting on violations
    const violations = results.violations;
    if (violations.length > 0) {
      console.log(`[A11y Failures] Detected ${violations.length} accessibility violation(s):`);
      for (const violation of violations) {
        console.log(`- [${violation.id}] ${violation.description}`);
      }
    }

    // Fail if there are any critical axe violations
    const criticalViolations = violations.filter(v => v.impact === "critical" || v.impact === "serious");
    expect(criticalViolations.length).toBe(0);
  });
});
