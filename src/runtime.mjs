import startDiscordClient from "./runtime/start-discord-client.mjs";
import { Client } from "discord.js";
import { log } from "@eliware/common";
import loadConfig from "./config/load-config.mjs";
import acquireGatewayIdentifyLock from "./gateway/lock/acquire-gateway-identify-lock.mjs";
import resolveGatewayIntentBits from "./runtime/resolve-gateway-intent-bits.mjs";

export default async function createDiscordRuntime({
  token = loadConfig().token,
  client: suppliedClient,
  loginTimeout = 15000,
  gatewayLock = true,
  gatewayLockOptions = {},
} = {}) {
  if (!token)
    throw Object.assign(new Error("DISCORD_TOKEN is not set."), {
      code: "DISCORD_TOKEN_MISSING",
      exitCode: 4,
    });
  const configured = loadConfig();
  const client =
    suppliedClient ?? new Client({ intents: resolveGatewayIntentBits(configured.intents) });
  const lock =
    gatewayLock && !suppliedClient
      ? await acquireGatewayIdentifyLock({ token, wait: loginTimeout, ...gatewayLockOptions })
      : null;
  let stopped = false;
  let resolveStopped;
  const stoppedPromise = new Promise((resolve) => {
    resolveStopped = resolve;
  });
  await startDiscordClient({ client, token, loginTimeout, lock });
  return {
    client,
    async shutdown() {
      if (stopped) return;
      stopped = true;
      try {
        await client.destroy();
      } catch (error) {
        log.warn("Discord shutdown failed", { error: error.message });
      }
      resolveStopped();
    },
    waitForStop() {
      return stoppedPromise;
    },
  };
}

export { default as resolveGatewayIntentBits } from "./runtime/resolve-gateway-intent-bits.mjs";
