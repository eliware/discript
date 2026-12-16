import "dotenv/config";

export default function configurationError(message) {
  return Object.assign(new Error(message), { code: "INVALID_CONFIGURATION", exitCode: 2 });
}
