import { GatewayIntentBits } from "discord.js";

export default function resolveGatewayIntentBits(names) {
  const resolved = names.map((name) => GatewayIntentBits[name]);
  const invalid = names.find((name, index) => resolved[index] === undefined);
  if (invalid)
    throw Object.assign(
      new Error(`DISCRIPT_INTENTS contains unknown gateway intent: ${invalid}.`),
      { code: "DISCRIPT_INTENTS_INVALID", exitCode: 2 },
    );
  return resolved;
}
