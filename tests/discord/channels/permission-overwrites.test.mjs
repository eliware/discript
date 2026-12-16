import { jest } from "@jest/globals";
import subject from "../../../src/discord/channels/permission-overwrites.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("manages permission overwrites and previews changes", async () => {
  const edit = jest.fn(async (id) => ({ id, type: 1 }));
  const remove = jest.fn();
  const channel = { id: "1", permissionOverwrites: { cache: new Map(), edit, delete: remove } };
  const deps = {
    channel,
    mapCache: () => [],
    normalizeOverwrite: (value) => value,
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps).permissions;
  expect(api.list()).toEqual([]);
  await expect(api.set()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
  await expect(api.set("2")).rejects.toMatchObject({ code: "PERMISSIONS_REQUIRED" });
  await expect(api.set("2", { allow: ["ViewChannel"] }, { reason: "test" })).resolves.toMatchObject(
    { id: "2", updated: true },
  );
  expect(edit).toHaveBeenCalledWith("2", { allow: ["ViewChannel"] }, { reason: "test" });
  await expect(api.delete()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
  await expect(api.delete("2")).resolves.toMatchObject({ deleted: true });
  const preview = subject({ ...deps, dryRun: true }).permissions;
  await expect(preview.set("2", { deny: [] })).resolves.toMatchObject({ dryRun: true, deny: [] });
  await expect(preview.delete("2")).resolves.toMatchObject({ dryRun: true });
  const unsupported = subject({ ...deps, channel: { id: "1" } }).permissions;
  await expect(unsupported.set("2", { allow: [] })).rejects.toMatchObject({
    code: "PERMISSIONS_UNSUPPORTED",
  });
  await expect(unsupported.delete("2")).rejects.toMatchObject({ code: "PERMISSIONS_UNSUPPORTED" });
});
