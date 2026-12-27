import { defineConfig } from "@playwright/test";
import production from "./playwright.config";

// Exercise the Next dev client on both preview URLs. Production builds don't
// open the HMR connection that can prevent the page from hydrating in dev.
export default defineConfig({
  testDir: "./tests",
  grep: /@motion\b/,
  workers: 1,
  use: production.use,
  projects: ["localhost", "127.0.0.1"].map((host) => ({
    name: host,
    use: { baseURL: `http://${host}:3000` },
  })),
  webServer: {
    command: "npm run dev -- --port 3000",
    env: { DNA_DATA_DIR: ".dna/flows" },
    port: 3000,
    reuseExistingServer: true,
  },
});
