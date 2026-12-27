import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default {
  // Keep the dev client connected when a preview uses a loopback IP.
  allowedDevOrigins: ["127.0.0.1", "[::1]"],
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  devIndicators: false,
  turbopack: {
    root: projectRoot,
  },
};
