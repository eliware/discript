import { jest } from "@jest/globals";
import subject from "../../../../src/discord/channels/thread/read-update.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("creates, archives, and updates threads with safety checks", async () => {
  const thread = {
    id: "2",
    name: "topic",
    setArchived: jest.fn(),
    edit: jest.fn(async (settings) => ({ ...settings })),
  };
  const channel = {
    id: "1",
    threads: {
      cache: new Map([["2", thread]]),
      create: jest.fn(async ({ name }) => ({ id: "3", name })),
    },
  };
  const deps = {
    channel,
    mapCache: (cache, fn) => [...cache.values()].map(fn),
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps);
  expect(api.list()).toEqual([{ id: "2", name: "topic", archived: false }]);
  await expect(api.create("new")).resolves.toEqual({ id: "3", name: "new", created: true });
  await expect(api.archive("2")).resolves.toEqual({ id: "2", archived: true });
  expect(thread.setArchived).toHaveBeenCalledWith(true);
  await expect(api.archive("missing")).rejects.toMatchObject({ code: "THREAD_NOT_FOUND" });
  await expect(api.update("2")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
  await expect(api.update("2", { name: "updated" })).resolves.toEqual({
    id: "2",
    name: "updated",
    updated: true,
  });
  await expect(api.update("missing", { name: "updated" })).rejects.toMatchObject({
    code: "THREADS_UNSUPPORTED",
  });
  const preview = subject({ ...deps, dryRun: true });
  await expect(preview.create("new")).resolves.toMatchObject({ dryRun: true });
  await expect(preview.archive("2")).resolves.toMatchObject({ dryRun: true });
  await expect(preview.update("2", { name: "new" })).resolves.toMatchObject({ dryRun: true });
});
