import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default {
  ...(process.env.DNA_WORKER === "true" && { output: "standalone" }),
  env: { DNA_WORKER: process.env.DNA_WORKER === "true" ? "true" : "false" },
  // Local SQLite data, admin invitations and development credentials must
  // never enter a function bundle through automatic file tracing.
  outputFileTracingExcludes: {
    "/*": ["./.dna/**/*", "./.env*", "./.vercel/**/*", "./.netlify/**/*"],
  },
  // Keep the dev client connected when a preview uses a loopback IP.
  allowedDevOrigins: ["127.0.0.1", "[::1]"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  devIndicators: false,
  turbopack: {
    root: projectRoot,
  },
};
