import { jest } from "@jest/globals";
import subject from "../../../../src/discord/guild/members/voice.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("covers voice controls, previews, and unsupported channels", async () => {
  const voice = {
    channelId: "2",
    serverMute: true,
    serverDeaf: false,
    setMute: jest.fn(),
    setDeaf: jest.fn(),
    setChannel: jest.fn(),
  };
  const member = { id: "1", voice };
  const guild = {
    channels: {
      cache: new Map([
        ["2", { type: "voice" }],
        ["3", { type: "text" }],
      ]),
    },
  };
  const dependencies = {
    member,
    guild,
    requireManageableMember: jest.fn(),
    requirePermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(dependencies).voice;
  expect(api.status()).toEqual({ memberId: "1", channelId: "2", muted: true, deafened: false });
  await expect(api.mute(false, { reason: "test" })).resolves.toEqual({
    memberId: "1",
    muted: false,
  });
  expect(voice.setMute).toHaveBeenCalledWith(false, "test");
  await expect(api.deafen()).resolves.toMatchObject({ deafened: true });
  await expect(api.disconnect()).resolves.toMatchObject({ disconnected: true });
  await expect(api.move("2")).resolves.toMatchObject({ channelId: "2", moved: true });
  await expect(api.move("3")).rejects.toMatchObject({ code: "VOICE_CHANNEL_REQUIRED" });
  await expect(api.move("missing")).rejects.toMatchObject({ code: "VOICE_CHANNEL_REQUIRED" });
  const preview = subject({ ...dependencies, dryRun: true }).voice;
  await expect(preview.mute()).resolves.toMatchObject({ dryRun: true, muted: true });
  await expect(preview.deafen()).resolves.toMatchObject({ dryRun: true, deafened: true });
  await expect(preview.disconnect()).resolves.toMatchObject({ dryRun: true });
  await expect(preview.move("2")).resolves.toMatchObject({ dryRun: true, moved: true });
  const unsupported = subject({ ...dependencies, member: { id: "1" } }).voice;
  expect(unsupported.status()).toMatchObject({ channelId: null, muted: false, deafened: false });
  for (const operation of [
    () => unsupported.mute(),
    () => unsupported.deafen(),
    () => unsupported.disconnect(),
    () => unsupported.move("2"),
  ]) {
    await expect(operation()).rejects.toMatchObject({ code: "VOICE_UNSUPPORTED" });
  }
});

test("clears server deafening", async () => {
  const requireApproval = jest.fn();
  const api = subject({
    member: { id: "1", voice: { setDeaf: jest.fn() } },
    guild: {},
    requireManageableMember: jest.fn(),
    requirePermission: jest.fn(),
    requireApproval,
  });
  await expect(api.voice.deafen(false)).resolves.toMatchObject({ deafened: false });
  expect(requireApproval).toHaveBeenCalledWith("Undeafening a member", {});
});
