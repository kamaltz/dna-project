import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  use: {
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: process.env.TEST_ARGS?.split(",") || [],
    },
  },
  webServer: {
    env: { DNA_DATA_DIR: ".dna/flows" },
    command: "npm start -- -H 127.0.0.1 -p 3123",
    port: 3123,
    reuseExistingServer: true,
  },
});
