import fs from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

function findChromium(): string | undefined {
  const cacheDir = path.join(process.env.HOME || "", ".cache", "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  for (const entry of fs.readdirSync(cacheDir)) {
    if (!entry.startsWith("chromium-")) continue;
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
      const cand = path.join(cacheDir, entry, sub);
      if (fs.existsSync(cand)) return cand;
    }
  }
  return undefined;
}

const executablePath = findChromium();

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  fullyParallel: true,
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "on-first-retry",
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "python3 -m http.server 4173 --bind 127.0.0.1 --directory out",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 15000,
  },
});
