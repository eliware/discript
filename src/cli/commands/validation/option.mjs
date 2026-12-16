import required from "../validation.mjs";

export default function option(options, key, message, code) {
  return required(options, key, message, code);
}
