import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import runConfig from "../../../src/cli/run/config.mjs";

test("writes the redacted configuration as JSON", () => {
  const stdout = jest.fn();
  const config = runConfig({}, stdout);
  expect(JSON.parse(stdout.mock.calls[0][0])).toEqual(config);
  expect([null, "[redacted]"]).toContain(config.token);
});
