import subject from "../../../src/gateway/retry/with-gateway-retry.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("retries transient errors without a reset delay", async () => {
  const delays = [];
  let attempt = 0;
  const result = await subject(
    async () => {
      if (attempt++ === 0)
        throw Object.assign(new Error("retry"), { code: "DISCORD_LOGIN_TIMEOUT" });
      return "ready";
    },
    { sleepFn: async (delay) => delays.push(delay) },
  );
  expect(result).toBe("ready");
  expect(delays).toEqual([250]);
});
