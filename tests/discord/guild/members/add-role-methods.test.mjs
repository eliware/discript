import { jest } from "@jest/globals";
import subject from "../../../../src/discord/guild/members/add-role-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("guards and executes member moderation and role changes", async () => {
  const member = {
    id: "1",
    roles: { add: jest.fn(), remove: jest.fn() },
    ban: jest.fn(),
    kick: jest.fn(),
    timeout: jest.fn(),
  };
  const deps = {
    member,
    guild: {},
    requireManageableRole: jest.fn(),
    requireManageableMember: jest.fn(),
    requirePermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps);
  await expect(api.addRole("2")).resolves.toMatchObject({ added: true });
  await expect(api.removeRole("2")).resolves.toMatchObject({ removed: true });
  await expect(api.ban("reason")).resolves.toMatchObject({ banned: true });
  await expect(api.kick("reason")).resolves.toMatchObject({ kicked: true });
  await expect(api.timeout(1000, "reason")).resolves.toMatchObject({
    timedOut: true,
    timeoutMs: 1000,
  });
  expect(member.roles.add).toHaveBeenCalledWith("2");
  expect(member.timeout).toHaveBeenCalledWith(1000, "reason");
  await expect(api.timeout(0)).rejects.toMatchObject({ code: "INVALID_DURATION" });
  await expect(api.timeout("invalid")).rejects.toMatchObject({ code: "INVALID_DURATION" });
  const preview = subject({ ...deps, dryRun: true });
  for (const operation of [
    () => preview.addRole("2"),
    () => preview.removeRole("2"),
    () => preview.ban(),
    () => preview.kick(),
    () => preview.timeout(1),
  ]) {
    await expect(operation()).resolves.toMatchObject({ dryRun: true });
  }
});

test("passes null moderation reasons and supports undeafening", async () => {
  const member = { id: "1", ban: jest.fn(), kick: jest.fn(), timeout: jest.fn() };
  const api = subject({
    member,
    guild: {},
    requireManageableMember: jest.fn(),
    requireManageableRole: jest.fn(),
    requirePermission: jest.fn(),
    requireApproval: jest.fn(),
  });
  await api.ban(null);
  await api.kick(null);
  await api.timeout(1, null);
  expect(member.ban).toHaveBeenCalledWith({ reason: undefined });
  expect(member.kick).toHaveBeenCalledWith(undefined);
  expect(member.timeout).toHaveBeenCalledWith(1, undefined);
});
