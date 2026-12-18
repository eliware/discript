import "../../../../test-fixtures/setup-env.mjs";
import { expect, jest, test } from "@jest/globals";
import subject from "../../../../src/discord/channels/thread/delete.mjs";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("previews thread deletion and rejects missing threads", async () => {
  const thread = { delete: jest.fn() };
  const deps = {
    channel: { id: "1", threads: { cache: new Map([["2", thread]]) } },
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  await expect(subject(deps).delete("2")).resolves.toEqual({ id: "2", deleted: true });
  await expect(subject(deps).delete("missing")).rejects.toMatchObject({
    code: "THREADS_UNSUPPORTED",
  });
  await expect(subject({ ...deps, dryRun: true }).delete("2")).resolves.toMatchObject({
    dryRun: true,
  });
});
