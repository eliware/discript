import { execFile } from "node:child_process";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import net from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import subject from "../src/broker/handle-broker-request.mjs";
const execute = promisify(execFile);

export default async function verifyChannelTopic() {
  const directory = await mkdtemp(join(tmpdir(), "discript-topic-"));
  const endpoint = join(directory, "broker.sock");
  const channel = { id: "123", name: "general", type: 0, topic: "First topic" };
  const runtime = {
    client: { channels: { cache: new Map([[channel.id, channel]]) } },
  };
  const server = net.createServer((socket) => {
    let buffer = "";
    socket.setEncoding("utf8");
    socket.on("data", (data) => {
      buffer += data;
      const newline = buffer.indexOf("\n");
      if (newline >= 0) void subject(buffer.slice(0, newline), socket, runtime);
    });
  });
  try {
    await new Promise((resolveListen, reject) => {
      server.once("error", reject);
      server.listen(endpoint, resolveListen);
    });
    await writeFile(
      join(directory, ".env"),
      `DISCRIPT_CONNECTION_MODE=daemon\nDISCRIPT_SOCKET_PATH=${endpoint}\n`,
    );
    const env = { PATH: process.env.PATH, HOME: directory, DISCRIPT_TEST_MODE: "1" };
    const cli = resolve("bin/discript.mjs");
    const script = 'channel = discord.channels.get("123")\nprint({topic: channel.topic})';
    const run = (...args) => execute(process.execPath, [cli, ...args], { cwd: directory, env });
    expect((await run("-e", script)).stdout).toContain("First topic");
    expect((await run("channels", "get", "--channel", "123", "--json")).stdout).toContain(
      "First topic",
    );
    channel.topic = "Updated topic";
    expect((await run("-e", script)).stdout).toContain("Updated topic");
    channel.topic = null;
    expect((await run("-e", script)).stdout).toContain("null");
    await expect(run("-e", 'discord.channels.get("missing")')).rejects.toThrow();
    await writeFile(
      join(directory, ".env"),
      `DISCRIPT_CONNECTION_MODE=daemon\nDISCRIPT_SOCKET_PATH=${endpoint}.missing\n`,
    );
    await expect(run("-e", script)).rejects.toMatchObject({
      stderr: expect.stringContaining("BROKER_UNAVAILABLE"),
    });
  } finally {
    await new Promise((resolveClose) => server.close(resolveClose));
    await rm(directory, { recursive: true, force: true });
  }
}
