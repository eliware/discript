import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export default function runLiveTests() {
  const executable = fileURLToPath(
    new URL("../../node_modules/@eliware/test/bin/eliware-test.mjs", import.meta.url),
  );
  const child = spawn(
    process.execPath,
    [executable, "tests/maintenance/live-tests.test.mjs", "tests/runtime.test.mjs"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        DISCRIPT_LIVE: "1",
        ...(process.argv.includes("--mutations") ? { DISCRIPT_LIVE_MUTATIONS: "1" } : {}),
      },
    },
  );
  child.on("error", (error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
  child.on("exit", (code) => {
    process.exitCode = code ?? 1;
  });
}
