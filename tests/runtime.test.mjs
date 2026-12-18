import { jest } from "@jest/globals";
import "../test-fixtures/setup-env.mjs";
import { EventEmitter as EventEmitterLegacySuite } from "node:events";
import {
  describe as describeLegacySuite,
  expect as expectLegacySuite,
  test as testLegacySuite,
} from "@jest/globals";
import createDiscordRuntimeLegacySuite from "../src/runtime.mjs";
import resolveGatewayIntentBitsLegacySuite from "../src/runtime/resolve-gateway-intent-bits.mjs";
import { GatewayIntentBits as GatewayIntentBitsLegacySuite } from "discord.js";
describeLegacySuite("Discord runtime lifecycle", () => {
  testLegacySuite("resolves configured gateway intent names", () => {
    expectLegacySuite(resolveGatewayIntentBitsLegacySuite(["Guilds", "MessageContent"])).toEqual([
      GatewayIntentBitsLegacySuite.Guilds,
      GatewayIntentBitsLegacySuite.MessageContent,
    ]);
    expectLegacySuite(() => resolveGatewayIntentBitsLegacySuite(["NotAnIntent"])).toThrow(
      "unknown gateway intent",
    );
  });
  testLegacySuite("rejects when no token is configured", async () => {
    await expectLegacySuite(
      createDiscordRuntimeLegacySuite({
        token: "",
      }),
    ).rejects.toMatchObject({
      code: "DISCORD_TOKEN_MISSING",
      exitCode: 4,
    });
  });
  testLegacySuite(
    "normalizes synchronous login failures and removes temporary listeners",
    async () => {
      const client = new EventEmitterLegacySuite();
      client.login = () => {
        throw Object.assign(new Error("sync login failed"), {
          code: "LOGIN_FAILED_SYNC",
        });
      };
      await expectLegacySuite(
        createDiscordRuntimeLegacySuite({
          token: "test-token",
          client,
        }),
      ).rejects.toMatchObject({
        code: "LOGIN_FAILED_SYNC",
      });
      expectLegacySuite(client.listenerCount("clientReady")).toBe(0);
      expectLegacySuite(client.listenerCount("error")).toBe(0);
    },
  );
});

import { describe as describeLive, expect as expectLive, test as testLive } from "@jest/globals";
import createDiscordRuntimeLive from "../src/runtime.mjs";
import createDiscordApiLive from "../src/discord.mjs";
import loadConfigLive from "../src/config/load-config.mjs";
import requireTestGuildLive from "../src/config/require-test-guild.mjs";
const liveLive = process.env.DISCRIPT_LIVE === "1";

if (liveLive) {
  describeLive("live Discord previews", () => {
    testLive(
      "validates role, message, and scheduled-event previews without mutation",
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
          await expectLive(guild.roles.create("discript-validation-role")).resolves.toMatchObject({
            dryRun: true,
            guildId: config.testGuild,
          });
          const textChannel = [...runtime.client.channels.cache.values()].find(
            (channel) => channel.guild?.id === config.testGuild && channel.type === 0,
          );
          expectLive(textChannel).toBeTruthy();
          await expectLive(
            api.channels.get(textChannel.id).send("discript-validation-message"),
          ).resolves.toMatchObject({
            dryRun: true,
            channelId: textChannel.id,
          });
          await expectLive(
            guild.scheduledEvents.create({
              name: "discript-validation-event",
              scheduledStartTime: "2030-01-01T00:00:00Z",
              entityType: 3,
            }),
          ).resolves.toMatchObject({
            dryRun: true,
          });
        } finally {
          await runtime.shutdown();
        }
      },
      30000,
    );
  });
}

test("creates clients with configured intents and releases owned runtimes", async () => {
  jest.resetModules();
  const client = { destroy: jest.fn(async () => {}) };
  const Client = jest.fn(function () {
    return client;
  });
  const lock = { release: jest.fn() };
  const acquire = jest.fn(async () => lock);
  const start = jest.fn(async () => {});
  jest.unstable_mockModule("discord.js", () => ({ Client }));
  jest.unstable_mockModule("../src/runtime/resolve-gateway-intent-bits.mjs", () => ({
    default: () => [],
  }));
  jest.unstable_mockModule("../src/config/load-config.mjs", () => ({
    default: () => ({ token: "test", intents: [] }),
  }));
  jest.unstable_mockModule("../src/gateway/lock/acquire-gateway-identify-lock.mjs", () => ({
    default: acquire,
  }));
  jest.unstable_mockModule("../src/runtime/start-discord-client.mjs", () => ({ default: start }));
  const { default: createRuntime } = await import("../src/runtime.mjs");
  const runtime = await createRuntime();
  expect(Client).toHaveBeenCalled();
  expect(acquire).toHaveBeenCalledWith(expect.objectContaining({ token: "test" }));
  expect(start).toHaveBeenCalledWith(expect.objectContaining({ client, lock }));
  await runtime.shutdown();
  await runtime.waitForStop();
  expect(client.destroy).toHaveBeenCalledTimes(1);
  const unlocked = await createRuntime({ token: "test", gatewayLock: false });
  await unlocked.shutdown();
  expect(acquire).toHaveBeenCalledTimes(1);
});
