import { expect, test } from "@playwright/test";

test.describe("Section 2, 3.4, 8: Responsive, layout, and quality checks", () => {
  test("8. Mobile 390px and narrow 320px have zero horizontal overflow and compact header", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const overflow390 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow390).toBe(false);
    await expect(page.getByTestId("mobile-menu-btn")).toBeVisible();
    await expect(page.getByTestId("mobile-search-btn")).toBeVisible();
    await expect(page.getByTestId("article-card")).toHaveCount(1);
    await expect(page.getByTestId("articles-toggle")).toHaveText("Show 5 more");

    await page.setViewportSize({ width: 320, height: 700 });
    const overflow320 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow320).toBe(false);
    expect(errors).toEqual([]);
  });

  test("Desktop 1440px semantics, FAQPage JSON-LD, single H1, and /styleguide", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    await expect(page.locator("footer")).toContainText(
      "Unofficial study project. Not affiliated with any course provider."
    );

    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    const jsonLd = JSON.parse(jsonLdRaw || "{}");
    expect(jsonLd["@type"]).toBe("FAQPage");
    expect(jsonLd.mainEntity).toHaveLength(9);

    const totalHeight = await page.evaluate(() => document.body.scrollHeight);
    expect(totalHeight).toBeGreaterThanOrEqual(9000);
    expect(totalHeight).toBeLessThanOrEqual(14000);

    await page.goto("/styleguide/");
    await expect(page.locator("h1")).toContainText("Northlight Design Tokens");
    expect(errors).toEqual([]);
  });
});
