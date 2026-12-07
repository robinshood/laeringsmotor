import { expect, test } from "@playwright/test";

test.describe("Northlight Open-Source AI Platform", () => {
  test("1. ModuleExplorer filters all 15 modules across competency tracks, shows YouTube videos + guide, and scores Mastery Quiz", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const section = page.getByTestId("section-modules");
    await expect(section).toBeVisible();

    // All 15 modules present by default
    const cards = page.locator('[data-testid^="module-card-M"]');
    await expect(cards).toHaveCount(15);

    // Track filtering counts match curriculum spec
    await page.getByTestId("track-filter-foundations").click();
    await expect(cards).toHaveCount(3);
    await expect(page.getByTestId("module-card-M01")).toBeVisible();
    await expect(page.getByTestId("module-card-M02")).toBeVisible();
    await expect(page.getByTestId("module-card-M04")).toBeVisible();

    await page.getByTestId("track-filter-practitioner").click();
    await expect(cards).toHaveCount(3);

    await page.getByTestId("track-filter-senior-engineer").click();
    await expect(cards).toHaveCount(4);
    await expect(page.getByTestId("module-card-M06")).toBeVisible();

    await page.getByTestId("track-filter-lead-architect").click();
    await expect(cards).toHaveCount(3);

    await page.getByTestId("track-filter-principal").click();
    await expect(cards).toHaveCount(2);

    // Return to All and select M01
    await page.getByTestId("track-filter-all").click();
    await expect(cards).toHaveCount(15);
    await page.getByTestId("module-card-M01").click();

    // Workspace shows YouTube videos and source-backed concept guide
    const videoSection = page.getByTestId("workspace-step-videos");
    await expect(videoSection).toBeVisible();
    const videoCards = videoSection.locator('[data-testid^="video-card-"]');
    expect(await videoCards.count()).toBeGreaterThanOrEqual(2);

    const guideSection = page.getByTestId("workspace-step-guide");
    await expect(guideSection).toBeVisible();
    await expect(guideSection).toContainText("[S004]");

    // Mark first video watched
    const firstWatchBtn = videoSection.locator('[data-testid^="video-watched-btn-"]').first();
    await firstWatchBtn.click();
    await expect(firstWatchBtn).toHaveAttribute("aria-pressed", "true");

    // Open Mastery Quiz modal and answer M01 questions (both correctIndex === 1)
    await page.getByTestId("start-quiz-btn").click();
    const modal = page.getByTestId("quiz-modal");
    await expect(modal).toBeVisible();

    // Question 1 of 2
    await page.getByTestId("quiz-option-1").click();
    await expect(page.getByTestId("quiz-feedback")).toBeVisible();
    await expect(page.getByTestId("quiz-source-badge")).toContainText("[S004]");
    await page.getByTestId("quiz-next-btn").click();

    // Question 2 of 2
    await page.getByTestId("quiz-option-1").click();
    await expect(page.getByTestId("quiz-feedback")).toBeVisible();
    await expect(page.getByTestId("quiz-source-badge")).toContainText("[S005]");
    await page.getByTestId("quiz-next-btn").click();

    // Results screen shows 100% score and Verified badge
    await expect(page.getByTestId("quiz-results")).toBeVisible();
    await expect(page.getByTestId("quiz-score-percent")).toHaveText("100% Score");
    await page.getByTestId("quiz-done-btn").click();
    await expect(modal).toHaveCount(0);

    await expect(page.getByTestId("workspace-verified-badge")).toBeVisible();
    await expect(page.getByTestId("module-verified-M01")).toBeVisible();
    await expect(page.getByTestId("modules-verified-counter")).toContainText("1 / 15 Verified");

    // Persistence across reload via localStorage
    await page.reload();
    await expect(page.getByTestId("modules-verified-counter")).toContainText("1 / 15 Verified");
    await expect(page.getByTestId("module-verified-M01")).toBeVisible();
  });

  test("2. CatalogSection searches and filters all 21 courses and persists course status across reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const catalog = page.getByTestId("section-catalog");
    await expect(catalog).toBeVisible();

    const courseCards = catalog.locator('[data-testid^="course-card-"]');
    await expect(courseCards).toHaveCount(21);
    await expect(page.getByTestId("catalog-result-count")).toContainText("Showing 21 of 21");

    // Search query narrows results
    await page.getByTestId("catalog-search").fill("Harvard");
    await expect(courseCards).toHaveCount(1);
    await expect(page.getByTestId("course-card-harvard-cs50-ai")).toBeVisible();

    // Reset filters restores all 21
    await page.getByTestId("catalog-reset-btn").click();
    await expect(courseCards).toHaveCount(21);

    // Free only filter
    await page.getByTestId("catalog-free-toggle").check();
    const freeCount = await courseCards.count();
    expect(freeCount).toBeGreaterThan(0);
    expect(freeCount).toBeLessThanOrEqual(21);

    // Certificate filter combined with Free only
    await page.getByTestId("catalog-cert-toggle").check();
    const freeCertCount = await courseCards.count();
    expect(freeCertCount).toBeGreaterThan(0);
    expect(freeCertCount).toBeLessThanOrEqual(freeCount);

    // Reset filters and update course status
    await page.getByTestId("catalog-reset-btn").click();
    const statusSelect = page.getByTestId("course-status-harvard-cs50-ai");
    await statusSelect.selectOption("completed");
    await expect(statusSelect).toHaveValue("completed");
    await expect(catalog).toContainText("1 Completed");

    // Status persists across reload
    await page.reload();
    await expect(page.getByTestId("course-status-harvard-cs50-ai")).toHaveValue("completed");
    await expect(page.getByTestId("section-catalog")).toContainText("1 Completed");
  });

  test("3. LinkedInHub generates valid Add-to-LinkedIn URL and imports Certifications.csv with deduplication", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const hub = page.getByTestId("section-linkedin");
    await expect(hub).toBeVisible();

    // All 4 certification tracks rendered
    await expect(hub.locator('[data-testid^="cert-track-"]')).toHaveCount(4);
    await expect(page.getByTestId("cert-track-cca-f")).toContainText("Pending partner status");

    // Add a diploma via form
    await page.getByTestId("cred-title-input").fill("Claude Certified Architect Foundations");
    await page.getByTestId("cred-issuer-input").fill("Anthropic");
    await page.getByTestId("cred-month-select").selectOption("6");
    await page.getByTestId("cred-year-input").fill("2026");
    await page.getByTestId("cred-id-input").fill("CCA-2026-99");
    await page.getByTestId("cred-url-input").fill("https://anthropic.skilljar.com/verify/CCA-2026-99");
    await page.getByTestId("save-credential-btn").click();

    // Validate generated Add-to-LinkedIn URL with encoded params
    const addLink = page.getByTestId("latest-linkedin-add-link");
    await expect(addLink).toBeVisible();
    const href = await addLink.getAttribute("href");
    expect(href).toBeTruthy();

    const parsed = new URL(href!);
    expect(`${parsed.origin}${parsed.pathname}`).toBe("https://www.linkedin.com/profile/add");
    expect(parsed.searchParams.get("startTask")).toBe("CERTIFICATION_NAME");
    expect(parsed.searchParams.get("name")).toBe("Claude Certified Architect Foundations");
    expect(parsed.searchParams.get("organizationName")).toBe("Anthropic");
    expect(parsed.searchParams.get("issueYear")).toBe("2026");
    expect(parsed.searchParams.get("issueMonth")).toBe("6");
    expect(parsed.searchParams.get("certId")).toBe("CCA-2026-99");
    expect(parsed.searchParams.get("certUrl")).toBe("https://anthropic.skilljar.com/verify/CCA-2026-99");

    // Upload sample LinkedIn Certifications.csv containing:
    // - 1 duplicate of the already-saved diploma (should be skipped)
    // - 2 unique new certifications (should be added)
    // - 1 intra-file duplicate (should be skipped)
    const sampleCsv = [
      "Name,Authority,Url,License Number,Started On,Finished On",
      "Claude Certified Architect Foundations,Anthropic,https://anthropic.skilljar.com/verify/CCA-2026-99,CCA-2026-99,Jun 2026,",
      "Microsoft Certified: Agentic AI Business Solutions Architect,Microsoft,https://learn.microsoft.com/en-us/credentials/,AB-100-77,May 2026,",
      "CS50 Introduction to AI with Python,Harvard University,https://cs50.harvard.edu/ai/,CS50AI-01,Apr 2026,",
      "CS50 Introduction to AI with Python,Harvard University,https://cs50.harvard.edu/ai/,CS50AI-01,Apr 2026,",
    ].join("\n");

    await page.getByTestId("linkedin-csv-input").setInputFiles({
      name: "Certifications.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(sampleCsv, "utf-8"),
    });

    await expect(page.getByTestId("csv-import-status")).toContainText(
      "Processed 4 rows: added 2, skipped 2"
    );

    const savedList = page.getByTestId("saved-credentials-list");
    await expect(savedList.locator('[data-testid^="credential-item-"]')).toHaveCount(3);
    await expect(savedList).toContainText("Microsoft Certified: Agentic AI Business Solutions Architect");
    await expect(savedList).toContainText("CS50 Introduction to AI with Python");

    // Verify persistence across reload
    await page.reload();
    await expect(
      page.getByTestId("saved-credentials-list").locator('[data-testid^="credential-item-"]')
    ).toHaveCount(3);
  });

  test("4. Zero console errors and zero third-party network requests on initial load; YouTube iframe loads only on play click", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const thirdPartyRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });
    page.on("request", (req) => {
      const url = req.url();
      if (url.startsWith("http://") || url.startsWith("https://")) {
        const host = new URL(url).hostname;
        if (host !== "127.0.0.1" && host !== "localhost") {
          thirdPartyRequests.push(url);
        }
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(thirdPartyRequests).toEqual([]);
    await expect(page.locator("iframe")).toHaveCount(0);

    // Block external YouTube embed load so offline test stays deterministic, then click Play inline
    await page.route("https://www.youtube-nocookie.com/**", (route) =>
      route.fulfill({ status: 200, contentType: "text/html", body: "<html><body>Mock Player</body></html>" })
    );
    const playToggle = page.locator('[data-testid^="video-embed-toggle-"]').first();
    await playToggle.click();

    const iframe = page.locator('iframe[src^="https://www.youtube-nocookie.com/embed/"]');
    await expect(iframe).toHaveCount(1);
    expect(consoleErrors).toEqual([]);
  });

  test("5. Zero horizontal overflow across 1440px, 768px, 390px, and 320px viewports", async ({
    page,
  }) => {
    const viewports = [
      { width: 1440, height: 900 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 320, height: 700 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/", { waitUntil: "networkidle" });

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        metrics.scrollWidth,
        `Horizontal overflow detected at ${vp.width}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`
      ).toBeLessThanOrEqual(metrics.innerWidth);
    }
  });
});
