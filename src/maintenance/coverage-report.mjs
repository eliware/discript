import { readFile } from "node:fs/promises";

export default async function reportCoverage() {
  const report = JSON.parse(
    await readFile(new URL("../../coverage/coverage-final.json", import.meta.url), "utf8"),
  );
  for (const [file, coverage] of Object.entries(report)) {
    const statements = Object.values(coverage.s ?? {});
    const functions = Object.values(coverage.f ?? {});
    const branches = Object.values(coverage.b ?? {}).flat();
    const missing = [statements, functions, branches].map(
      (counts) => counts.filter((count) => count === 0).length,
    );
    if (missing.some(Boolean)) {
      console.log(
        `${file}: ${missing[0]} statements, ${missing[1]} functions, ${missing[2]} branches`,
      );
    }
  }
}
