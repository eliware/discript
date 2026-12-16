import { execFileSync, spawn } from "node:child_process";
import https from "node:https";

function requireLoopback(url) {
  const hostname = new URL(url).hostname;
  if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname)) {
    throw new Error("Test requests must use a loopback address.");
  }
}

export function fetchLocal(url, options) {
  requireLoopback(url);
  return fetch(url, options);
}

export function requestLocalTls(url, options, callback) {
  requireLoopback(url);
  return https.request(url, options, callback);
}

export function spawnTestProcess(executable, args, options) {
  return spawn(executable, args, options);
}

export function runOpenSsl(executable, args, options) {
  if (executable !== "openssl") throw new Error("Expected the OpenSSL executable.");
  return execFileSync(executable, args, options);
}
