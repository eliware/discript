import subject from "../../../src/rest-api/execute-rest/operation.mjs";
import { expect, jest, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("omits the request body for destructive REST operations", async () => {
  const request = jest.fn(async () => "deleted");
  await expect(
    subject(["channels", "delete"], { channel: "1", yes: true }, { request }),
  ).resolves.toBe("deleted");
  expect(request).toHaveBeenCalledWith("/channels/1", { method: "DELETE" });
});

test("previews a bodyless deletion", async () => {
  await expect(
    subject(["channels", "delete"], { channel: "1", dry_run: true }, {}),
  ).resolves.toEqual({ dryRun: true, method: "DELETE", route: "/channels/1" });
});
