import cliError from "./cli-error.mjs";

export default function requireValue(argv, index, option) {
  const value = argv[index];
  if (!value || value.startsWith("-"))
    throw cliError(`${option} requires a value`, "MISSING_OPTION_VALUE", 2);
  return value;
}
