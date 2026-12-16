export default function required(options, key, message, code = `${key.toUpperCase()}_REQUIRED`) {
  if (options[key] === undefined || options[key] === "")
    throw Object.assign(new Error(message), { code, exitCode: 2 });
  return options[key];
}

export { default as option } from "./validation/option.mjs";
export { default as handled } from "./validation/handled.mjs";
export { default as unhandled } from "./validation/unhandled.mjs";
