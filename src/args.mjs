import requireValue from "./args/require-value.mjs";
import cliError from "./args/cli-error.mjs";
import { VALUE_OPTIONS, OPTION_ALIASES, KNOWN_OPTIONS } from "./args/values.mjs";

export default function parseArgs(argv = []) {
  const positionals = [];
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === "--") {
      positionals.push(...argv.slice(index + 1));
      break;
    }
    if (!token.startsWith("-") || token === "-") {
      positionals.push(token);
      continue;
    }
    if (token === "-h") options.help = true;
    else if (token === "-v") options.version = true;
    else if (token === "-e") options.eval = requireValue(argv, ++index, "-e");
    else if (token === "-y") options.yes = true;
    else if (token === "--rest") options.rest = true;
    else if (token === "--broker") options.broker = true;
    else if (token === "--direct") options.direct = true;
    else if (token === "--stdio") options.stdio = true;
    else if (token.startsWith("--")) {
      const [rawKey, inlineValue] = token.slice(2).split("=", 2);
      const parsedKey = rawKey.replaceAll("-", "_");
      const key = OPTION_ALIASES[parsedKey] ?? parsedKey;
      if (!KNOWN_OPTIONS.has(parsedKey) && !KNOWN_OPTIONS.has(key))
        throw cliError(`Unknown option: --${rawKey}`, "UNKNOWN_OPTION", 2);
      if (inlineValue !== undefined) options[key] = inlineValue;
      else if (VALUE_OPTIONS.has(key)) options[key] = requireValue(argv, ++index, `--${rawKey}`);
      else options[key] = true;
    } else {
      throw cliError(`Unknown option: ${token}`, "INVALID_OPTION", 2);
    }
  }

  return { positionals, options };
}

export { default as cliError } from "./args/cli-error.mjs";
