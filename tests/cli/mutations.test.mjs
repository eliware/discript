import previewMutation from "../../src/cli/mutations.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

import createDiscordApi from "../../src/discord.mjs";

import run from "../../src/cli.mjs";

describe("channel mutations", () => {
  test("creates channels only with approval", async () => {
    const create = jest.fn(async (settings) => ({
      id: "2",
      name: settings.name,
      type: settings.type,
    }));
    const api = createDiscordApi(
      {
        guilds: {
          cache: new Map([
            ["1", { id: "1", name: "test", channels: { cache: new Map(), create } }],
          ]),
        },
      },
      { yes: true },
    );
    await expect(api.guilds.get("1").channels.create("temporary")).resolves.toEqual({
      id: "2",
      name: "temporary",
      type: 0,
    });
    expect(create).toHaveBeenCalledWith({ name: "temporary", type: 0 });
  });

  test("previews channel creation", async () => {
    const create = jest.fn();
    const api = createDiscordApi(
      {
        guilds: {
          cache: new Map([
            ["1", { id: "1", name: "test", channels: { cache: new Map(), create } }],
          ]),
        },
      },
      { dryRun: true },
    );
    await expect(api.guilds.get("1").channels.create("temporary")).resolves.toEqual({
      dryRun: true,
      guildId: "1",
      name: "temporary",
      type: 0,
    });
    expect(create).not.toHaveBeenCalled();
  });
});

describe("direct dry-run validation", () => {
  test("validates required mutation targets without connecting", async () => {
    const output = [];
    await expect(
      run(["channels", "create", "--dry-run", "--guild", "123", "--name", "preview", "--json"], {
        stdout: (value) => output.push(value),
        stdin: { isTTY: true },
      }),
    ).resolves.toMatchObject({ dryRun: true, action: "channels.create" });
    expect(output[0]).toContain('"dryRun": true');
  });

  test("reports missing fields in dry-run mode", async () => {
    await expect(
      run(["messages", "delete", "--dry-run", "--channel", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "MESSAGE_REQUIRED", exitCode: 2 });
  });

  test("validates emoji and sticker mutation fields in dry-run mode", async () => {
    await expect(
      run(["emojis", "create", "--dry-run", "--guild", "123", "--name", "wave"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "FILE_REQUIRED", exitCode: 2 });
    await expect(
      run(
        [
          "stickers",
          "create",
          "--dry-run",
          "--guild",
          "123",
          "--name",
          "wave",
          "--file",
          "/tmp/wave.png",
        ],
        { stdout: () => {}, stdin: { isTTY: true } },
      ),
    ).rejects.toMatchObject({ code: "TAGS_REQUIRED", exitCode: 2 });
  });

  test("validates webhook mutation fields in dry-run mode", async () => {
    await expect(
      run(["webhooks", "create", "--dry-run", "--channel", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "NAME_REQUIRED", exitCode: 2 });
    await expect(
      run(["webhooks", "delete", "--dry-run", "--channel", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "WEBHOOK_REQUIRED", exitCode: 2 });
  });

  test("validates permission overwrite fields in dry-run mode", async () => {
    await expect(
      run(["permissions", "set", "--dry-run", "--channel", "123", "--target", "456"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "PERMISSIONS_REQUIRED", exitCode: 2 });
    await expect(
      run(["permissions", "delete", "--dry-run", "--channel", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "TARGET_REQUIRED", exitCode: 2 });
  });

  test("validates voice-user command targets in dry-run mode", async () => {
    await expect(
      run(["voice-users", "mute", "--dry-run", "--guild", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "USER_REQUIRED", exitCode: 2 });
    await expect(
      run(["voice-users", "move", "--dry-run", "--guild", "123", "--user", "456"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "CHANNEL_REQUIRED", exitCode: 2 });
    await expect(
      run(["voice-users", "unmute", "--dry-run", "--guild", "123"], {
        stdout: () => {},
        stdin: { isTTY: true },
      }),
    ).rejects.toMatchObject({ code: "USER_REQUIRED", exitCode: 2 });
  });
});

describe("mutation previews", () => {
  const complete = {
    guild: "1",
    channel: "2",
    role: "3",
    user: "4",
    message: "5",
    event: "6",
    name: "name",
    duration: 10,
    content: "text",
    emoji: "wave",
    messages: ["5"],
    invite: "invite",
    start: "2030-01-01",
    file: "image.png",
    sticker: "7",
    tags: "wave",
    webhook: "8",
    target: "9",
    allow: ["ViewChannel"],
    thread: "10",
  };

  const commands = [
    ["roles", "create", ["guild", "name"]],
    ["roles", "update", ["guild", "name"]],
    ["roles", "delete", ["guild", "role"]],
    ["roles", "add", ["guild", "user", "role"]],
    ["roles", "remove", ["guild", "user", "role"]],
    ["moderation", "timeout", ["guild", "user", "duration"]],
    ["channels", "create", ["guild", "name"]],
    ["channels", "delete", ["channel"]],
    ["threads", "create", ["channel", "name"]],
    ["threads", "update", ["channel", "name", "thread"]],
    ["threads", "archive", ["channel", "thread"]],
    ["threads", "delete", ["channel", "thread"]],
    ["messages", "send", ["channel", "content"]],
    ["messages", "edit", ["channel", "message", "content"]],
    ["messages", "delete", ["channel", "message"]],
    ["messages", "react", ["channel", "message", "emoji"]],
    ["messages", "bulk-delete", ["channel", "messages"]],
    ["invites", "create", ["guild", "channel"]],
    ["invites", "delete", ["invite"]],
    ["events", "create", ["guild", "name", "start"]],
    ["events", "update", ["guild", "event"]],
    ["events", "delete", ["guild", "event"]],
    ["emojis", "create", ["guild", "name", "file"]],
    ["emojis", "update", ["guild", "emoji", "name"]],
    ["emojis", "delete", ["guild", "emoji"]],
    ["stickers", "create", ["guild", "name", "file", "tags"]],
    ["stickers", "update", ["guild", "sticker"]],
    ["stickers", "delete", ["guild", "sticker"]],
    ["webhooks", "create", ["channel", "name"]],
    ["webhooks", "update", ["channel", "name", "webhook"]],
    ["webhooks", "delete", ["channel", "webhook"]],
    ["permissions", "set", ["channel", "target", "allow"]],
    ["permissions", "delete", ["channel", "target"]],
    ["voice-users", "move", ["guild", "user", "channel"]],
    ["voice", "join", ["channel"]],
    ["voice", "leave", ["guild"]],
  ];

  test("validates each required field and returns complete previews", () => {
    for (const [resource, action, fields] of commands) {
      const options = Object.fromEntries(fields.map((field) => [field, complete[field]]));
      if (resource === "events" && action === "update") options.name = "updated";
      if (resource === "stickers" && action === "update") options.name = "updated";
      expect(previewMutation([resource, action], options)).toMatchObject({
        dryRun: true,
        action: resource + "." + action,
        parameters: options,
      });
      for (const field of fields) {
        const incomplete = { ...options };
        delete incomplete[field];
        expect(() => previewMutation([resource, action], incomplete)).toThrow();
      }
    }
  });

  test("requires at least one update field or permission change", () => {
    expect(() => previewMutation(["events", "update"], { guild: "1", event: "6" })).toThrow(
      "requires --name, --description, or --start",
    );
    expect(() => previewMutation(["stickers", "update"], { guild: "1", sticker: "7" })).toThrow(
      "requires --name, --description, or --tags",
    );
    expect(() => previewMutation(["permissions", "set"], { channel: "2", target: "9" })).toThrow(
      "requires --allow and/or --deny",
    );
    expect(
      previewMutation(["permissions", "set"], { channel: "2", target: "9", deny: [] }),
    ).toMatchObject({
      dryRun: true,
    });
  });

  test("omits display and approval options from previews", () => {
    expect(
      previewMutation(["other"], { json: true, pretty: true, dry_run: true, yes: true, name: "x" }),
    ).toEqual({
      dryRun: true,
      action: "other.run",
      command: ["other"],
      parameters: { name: "x" },
    });
  });
});

test("previews read-only permission lists and non-timeout moderation", () => {
  expect(previewMutation(["permissions", "list"], { channel: "1" })).toMatchObject({
    dryRun: true,
  });
  expect(previewMutation(["moderation", "kick"], { guild: "1", user: "2" })).toMatchObject({
    dryRun: true,
  });
  expect(previewMutation(["voice-users", "mute"], { guild: "1", user: "2" })).toMatchObject({
    dryRun: true,
  });
});
