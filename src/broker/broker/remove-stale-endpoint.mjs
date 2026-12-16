import { lstat, unlink } from "node:fs/promises";
import brokerEndpointIsActive from "./endpoint-is-active.mjs";
import brokerAlreadyRunningError from "./already-running-error.mjs";

export default async function removeStaleEndpoint(endpoint) {
  if (endpoint.startsWith("\\\\.\\pipe\\")) return;
  let entry;
  try {
    entry = await lstat(endpoint);
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }
  if (!entry.isSocket())
    throw Object.assign(new Error("The broker endpoint is not a socket."), { code: "EEXIST" });
  if (await brokerEndpointIsActive(endpoint)) throw brokerAlreadyRunningError(endpoint);
  await unlink(endpoint);
}
