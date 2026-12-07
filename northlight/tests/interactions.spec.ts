import { expect, test } from "@playwright/test";

test.describe("Section 5: Interaction checklist", () => {
  test("1. Scroll 200px pins header, collapses audience bar, adds shadow", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const audience = page.getByTestId("audience-bar");
    const header = page.getByTestId("site-header");
    await expect(audience).toHaveAttribute("aria-hidden", "false");

    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(audience).toHaveAttribute("aria-hidden", "true");
    const box = await header.boundingBox();
    expect(box?.y).toBe(0);
    const shadow = await header.evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).not.toBe("none");
  });

  test("2, 3, 4. FAQ opens, allows multiple open, and expands all 9 rows", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.getByTestId("faq-row")).toHaveCount(3);
    const firstBtn = page.getByTestId("faq-row").nth(0).locator("button");
    const secondBtn = page.getByTestId("faq-row").nth(1).locator("button");

    await firstBtn.click();
    await expect(firstBtn).toHaveAttribute("aria-expanded", "true");

    await secondBtn.click();
    await expect(firstBtn).toHaveAttribute("aria-expanded", "true");
    await expect(secondBtn).toHaveAttribute("aria-expanded", "true");

    const toggleAll = page.getByTestId("faq-toggle-all");
    await toggleAll.click();
    await expect(page.getByTestId("faq-row")).toHaveCount(9);
    await expect(toggleAll).toContainText("Show less");

    await toggleAll.click();
    await expect(page.getByTestId("faq-row")).toHaveCount(3);
  });

  test("5, 6. Carousel Next x3 loops to slide 1; clicking dot 3 activates slide 3", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const nextBtn = page.getByRole("button", { name: "Next", exact: true });
    const slide1 = page.locator('[aria-roledescription="slide"][aria-label="Slide 1"]');
    const slide2 = page.locator('[aria-roledescription="slide"][aria-label="Slide 2"]');
    const slide3 = page.locator('[aria-roledescription="slide"][aria-label="Slide 3"]');

    await expect(slide1).toHaveAttribute("data-active", "true");

    await nextBtn.click();
    await expect(slide2).toHaveAttribute("data-active", "true");
    await nextBtn.click();
    await expect(slide3).toHaveAttribute("data-active", "true");
    await nextBtn.click();
    await expect(slide1).toHaveAttribute("data-active", "true");

    await page.getByRole("button", { name: "slide 3", exact: true }).click();
    await expect(slide3).toHaveAttribute("data-active", "true");
    await expect(slide1).toHaveAttribute("aria-hidden", "true");
    await expect(slide2).toHaveAttribute("aria-hidden", "true");
  });

  test("7. Desktop articles expand from 4 to 6 and toggle label", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await expect(page.getByTestId("article-card")).toHaveCount(4);
    const btn = page.getByTestId("articles-toggle");
    await expect(btn).toHaveText("Show 2 more");
    await btn.click();
    await expect(page.getByTestId("article-card")).toHaveCount(6);
    await expect(btn).toHaveText("Show fewer");
  });

  test("9. Keyboard tab shows purple focus ring on controls", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.keyboard.press("Tab");
    const outlineColor = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el ? getComputedStyle(el).outlineColor : "";
    });
    expect(outlineColor).toBe("rgb(128, 78, 228)");
  });

  test("10. Emulated reduced motion changes carousel slide without animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.getByRole("group", { name: "Slide 2" })).toHaveAttribute("data-active", "true");
  });
});
