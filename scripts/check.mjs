import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
let failed = false;

function check(label, condition, detail = "") {
  const status = condition ? "OK" : "MISSING";
  console.log(`${status} ${label}${condition || !detail ? "" : ` (${detail})`}`);
  if (!condition) failed = true;
}

const nodeMajor = Number(process.versions.node.split(".")[0]);
check(`Node v${process.versions.node}`, nodeMajor === 24, "Node.js 24 is required");

for (const path of [
  "AGENTS.md",
  ".codex/config.toml",
  "app/page.tsx",
  "app/jasa/page.tsx",
  "node_modules/next/package.json",
  "node_modules/@playwright/mcp/cli.js",
]) {
  check(path, existsSync(resolve(root, path)));
}

const cliPath = resolve(root, "node_modules/@playwright/mcp/cli.js");
if (existsSync(cliPath)) {
  const result = spawnSync(process.execPath, [cliPath, "--help"], {
    cwd: root,
    encoding: "utf8",
    timeout: 10_000,
    windowsHide: true,
  });
  check(
    "Playwright MCP CLI",
    result.status === 0,
    result.error?.message ?? result.stderr?.trim() ?? `exit code ${result.status}`,
  );
} else {
  check("Playwright MCP CLI", false, "CLI file is missing");
}

process.exitCode = failed ? 1 : 0;
