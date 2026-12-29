import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// OpenNext embeds Next's environment files. Only copy public source inputs.
const stage = mkdtempSync(join(tmpdir(), "dna-workers-"));
const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
if (!/^62\d{8,13}$/.test(phone ?? "")) {
  throw new Error("Set NEXT_PUBLIC_WHATSAPP_NUMBER before building.");
}
const run = (command) =>
  execSync(command, {
    cwd: stage,
    stdio: "inherit",
    env: { ...process.env, DNA_WORKER: "true" },
  });
try {
  for (const file of [
    "app", "public", "package.json", "package-lock.json", "tsconfig.json",
    "next.config.mjs", "postcss.config.mjs", "open-next.config.ts",
    "wrangler.jsonc", "worker.mjs", "scripts/check-deploy.mjs",
  ]) cpSync(file, join(stage, file), { recursive: true });
  run("npm ci --include=dev --prefer-offline --no-fund --no-audit");
  run("npm run build && node scripts/check-deploy.mjs");
  run("npx --no-install opennextjs-cloudflare build --skipNextBuild");
  const bundle = join(stage, ".open-next");
  const env = readFileSync(join(bundle, "cloudflare/next-env.mjs"), "utf8");
  if (!env.trim().split(/\r?\n/).every(line => /^export const \w+ = \{\};$/.test(line))) {
    throw new Error("Unexpected environment data in Worker bundle.");
  }
  rmSync(".open-next", { recursive: true, force: true });
  cpSync(bundle, ".open-next", { recursive: true });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
