import { jest } from "@jest/globals";
import { EventEmitter } from "node:events";
const spawn = jest.fn();
jest.unstable_mockModule("node:child_process", () => ({ spawn }));
const { default: subject } = await import("../../src/maintenance/live-tests.mjs");
import { schedule } from "../../test-fixtures/timing.mjs";
import { randomUUID } from "node:crypto";

import { expect, test } from "@jest/globals";
import { describe as describeLive, expect as expectLive, test as testLive } from "@jest/globals";
import createDiscordRuntimeLive from "../../src/runtime.mjs";
import createDiscordApiLive from "../../src/discord.mjs";
import runLive from "../../src/cli.mjs";
import loadConfigLive from "../../src/config/load-config.mjs";
import requireTestGuildLive from "../../src/config/require-test-guild.mjs";
const liveLive = process.env.DISCRIPT_LIVE === "1";
const enabledLive =
  process.env.DISCRIPT_LIVE === "1" && process.env.DISCRIPT_LIVE_MUTATIONS === "1";
import "../../test-fixtures/setup-env.mjs";
if (liveLive) {
  describeLive("live Discord integration", () => {
    testLive(
      "lists the configured test guild",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const guild = createDiscordApiLive(runtime.client).guilds.get(
            requireTestGuildLive(config),
          );
          expectLive(guild.id).toBe(config.testGuild);
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
    testLive(
      "registers an event handler, runs a timer, and inspects voice status without mutation",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const payload = await new Promise((resolve) => {
            runtime.client.once("discriptLiveSynthetic", resolve);
            schedule(
              () =>
                runtime.client.emit("discriptLiveSynthetic", {
                  ok: true,
                }),
              10,
            );
          });
          expectLive(payload).toEqual({
            ok: true,
          });
          const timerResult = await new Promise((resolve) =>
            schedule(() => resolve("timer-fired"), 10),
          );
          expectLive(timerResult).toBe("timer-fired");
          const status = await createDiscordApiLive(runtime.client).voice.status(
            requireTestGuildLive(config),
          );
          expectLive(status).toMatchObject({
            guildId: config.testGuild,
            connected: false,
          });
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
    testLive(
      "validates a direct dry-run through the CLI without mutation",
      async () => {
        const config = loadConfigLive();
        const output = [];
        const result = await runLive(
          [
            "channels",
            "create",
            "--guild",
            requireTestGuildLive(config),
            "--name",
            "discript-live-preview",
            "--dry-run",
            "--validate",
            "--json",
          ],
          {
            stdout: (value) => output.push(value),
            stdin: {
              isTTY: true,
            },
          },
        );
        expectLive(result).toMatchObject({
          dryRun: true,
          guildId: config.testGuild,
          name: "discript-live-preview",
        });
        expectLive(output).toHaveLength(1);
      },
      30000,
    );

    testLive(
      "validates protected moderation and invalid voice targets",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const api = createDiscordApiLive(runtime.client, {
            dryRun: true,
          });
          const guild = api.guilds.get(requireTestGuildLive(config));
          const botMember = [
            ...runtime.client.guilds.cache.get(config.testGuild).members.cache.values(),
          ].find((member) => member.user?.bot);
          expectLive(botMember).toBeTruthy();
          await expectLive(guild.members.get(botMember.id).timeout(1000)).rejects.toMatchObject({
            code: "MEMBER_PROTECTED",
            exitCode: 5,
          });
          const textChannel = [...runtime.client.channels.cache.values()].find(
            (channel) => channel.guild?.id === config.testGuild && channel.type === 0,
          );
          expectLive(textChannel).toBeTruthy();
          await expectLive(api.voice.join(textChannel.id)).rejects.toMatchObject({
            code: "VOICE_CHANNEL_REQUIRED",
            exitCode: 2,
          });
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
    testLive(
      "lists channel webhooks without mutation",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const textChannel = [...runtime.client.channels.cache.values()].find(
            (channel) => channel.guild?.id === config.testGuild && channel.type === 0,
          );
          expectLive(textChannel).toBeTruthy();
          const webhooks = await createDiscordApiLive(runtime.client)
            .channels.get(textChannel.id)
            .webhooks.list();
          expectLive(Array.isArray(webhooks)).toBe(true);
          expectLive(webhooks.every((webhook) => webhook.channelId === textChannel.id)).toBe(true);
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
    testLive(
      "lists channel permission overwrites without mutation",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const textChannel = [...runtime.client.channels.cache.values()].find(
            (channel) => channel.guild?.id === config.testGuild && channel.type === 0,
          );
          expectLive(textChannel).toBeTruthy();
          const overwrites = createDiscordApiLive(runtime.client)
            .channels.get(textChannel.id)
            .permissions.list();
          expectLive(Array.isArray(overwrites)).toBe(true);
          expectLive(overwrites.every((overwrite) => overwrite.id)).toBe(true);
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
    testLive(
      "reads member voice status without mutation",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        try {
          const guild = runtime.client.guilds.cache.get(config.testGuild);
          const botMember = [...guild.members.cache.values()].find((member) => member.user?.bot);
          expectLive(botMember).toBeTruthy();
          const status = createDiscordApiLive(runtime.client)
            .guilds.get(config.testGuild)
            .members.get(botMember.id)
            .voice.status();
          expectLive(status).toMatchObject({
            memberId: botMember.id,
            channelId: null,
            muted: false,
            deafened: false,
          });
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
  });
}
if (enabledLive) {
  describeLive("live Discord mutations", () => {
    testLive(
      "creates and deletes a temporary test channel",
      async () => {
        const config = loadConfigLive();
        const runtime = await createDiscordRuntimeLive({
          token: config.token,
        });
        let created;
        try {
          const guild = createDiscordApiLive(runtime.client, {
            yes: true,
          }).guilds.get(requireTestGuildLive(config));
          created = await guild.channels.create(`discript-test-${randomUUID()}`);
          expectLive(created.id).toBeTruthy();
          const api = createDiscordApiLive(runtime.client, {
            yes: true,
          });
          const message = await api.channels.get(created.id).send("discript mutation test");
          await api.messages.edit(created.id, message.id, "discript mutation test edited");
          await api.messages.delete(created.id, message.id);
          await api.channels.get(created.id).delete();
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
  });
}

test("starts the opt-in test runner and propagates its exit status", () => {
  const child = new EventEmitter();
  spawn.mockReturnValue(child);
  const previous = process.exitCode;
  try {
    expect(subject()).toBeUndefined();
    expect(spawn).toHaveBeenCalledWith(
      process.execPath,
      expect.arrayContaining(["tests/maintenance/live-tests.test.mjs"]),
      expect.objectContaining({
        env: expect.objectContaining({ DISCRIPT_LIVE: "1" }),
      }),
    );
    child.emit("exit", 7);
    expect(process.exitCode).toBe(7);
    child.emit("exit", null);
    expect(process.exitCode).toBe(1);
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      child.emit("error", new Error("spawn failed"));
      expect(log).toHaveBeenCalledWith("spawn failed");
    } finally {
      log.mockRestore();
    }
  } finally {
    process.exitCode = previous;
  }
});

test("enables mutation mode for the live runner", () => {
  const previous = [...process.argv];
  process.argv.push("--mutations");
  try {
    spawn.mockReturnValue(new EventEmitter());
    subject();
    expect(spawn).toHaveBeenLastCalledWith(
      process.execPath,
      expect.any(Array),
      expect.objectContaining({
        env: expect.objectContaining({ DISCRIPT_LIVE_MUTATIONS: "1" }),
      }),
    );
  } finally {
    process.argv.splice(0, process.argv.length, ...previous);
  }
});
