import { describe, expect, jest, test } from "@jest/globals";
import createChannelUpdate from "../../../../../src/discord/guild/channels/channel/update.mjs";

describe("channel updates", () => {
  test("validates fields and permissions", async () => {
    const checkPermission = jest.fn(() => {
      throw new Error("Permission denied");
    });
    const update = createChannelUpdate({ checkPermission });
    await expect(update()).rejects.toMatchObject({ code: "CHANNEL_FIELDS_REQUIRED" });
    expect(checkPermission).not.toHaveBeenCalled();
    await expect(update({ name: "new" })).rejects.toThrow("Permission denied");
  });

  test("previews changes and applies approved updates", async () => {
    const edit = jest.fn(async (changes) => ({ id: "1", ...changes }));
    const requireApproval = jest.fn();
    const update = createChannelUpdate({
      channel: { id: "1", edit },
      normalizeChannel: (channel) => channel,
      requireApproval,
      checkPermission: () => {},
    });
    await expect(
      update(
        { name: "new", topic: null, uncategorized: true, position: "2" },
        {
          dryRun: true,
        },
      ),
    ).resolves.toEqual({
      dryRun: true,
      channelId: "1",
      name: "new",
      topic: null,
      parent: null,
      position: 2,
      updated: true,
    });
    expect(edit).not.toHaveBeenCalled();
    await expect(
      update({ topic: "topic", category: "3" }, { reason: "reason" }),
    ).resolves.toMatchObject({
      id: "1",
      topic: "topic",
      parent: "3",
      updated: true,
    });
    expect(edit).toHaveBeenCalledWith({ topic: "topic", parent: "3" }, "reason");
    expect(requireApproval).toHaveBeenCalledTimes(2);
  });

  test("reports unavailable channel editing", async () => {
    const update = createChannelUpdate({
      channel: { id: "1" },
      checkPermission: () => {},
      requireApproval: () => {},
    });
    await expect(update({ name: "new" })).rejects.toMatchObject({ code: "CHANNELS_UNSUPPORTED" });
  });
});
