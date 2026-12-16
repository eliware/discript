import loadConfig from "../../config/load-config.mjs";
import redactedConfig from "../../config/redacted/config.mjs";
import writeResult from "../../output.mjs";

export default function runConfig(options, stdout) {
  const value = redactedConfig(loadConfig());
  writeResult(value, { ...options, json: true }, stdout);
  return value;
}
