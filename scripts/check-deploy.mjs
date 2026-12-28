import { globSync, readFileSync, readdirSync } from "node:fs";

// The framework adapter packages Next's traced files independently of Git.
// Fail before packaging if it picked up local data or environment files.
const privatePath =
  /(?:^|[\\/])(?:\.dna|\.vercel|\.env(?:\.[^\\/]*)?|[^\\/]+\.sqlite(?:-wal|-shm)?)(?:[\\/]|$)/i;

const traces = globSync(".next/server/**/*.nft.json");
if (!traces.length) throw new Error("Next.js traces not found.");
for (const trace of traces) {
  const { files } = JSON.parse(readFileSync(trace, "utf8"));
  if (files.some((path) => privatePath.test(path))) {
    throw new Error("Private files in Next.js trace: " + trace);
  }
}
for (const dir of [".next/standalone", "public"]) {
  if (
    readdirSync(dir, { recursive: true }).some((path) => privatePath.test(path))
  ) {
    throw new Error("Private file in deployment output.");
  }
}
console.log("Checked " + traces.length + " Next.js traces for private files.");
