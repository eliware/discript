import verifyChannelTopic from "../../test-fixtures/channel-topic-broker.mjs";
import { jest } from "@jest/globals";
import subject from "../../src/broker/handle-broker-request.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("handles status, commands, scripts, shutdown, and malformed requests", async () => {
  const write = jest.fn();
  const socket = { write };
  const runtime = { client: { isReady: () => false } };
  const close = jest.fn();
  const send = async (request) => {
    await subject(
      typeof request === "string" ? request : JSON.stringify(request),
      socket,
      runtime,
      close,
    );
    return JSON.parse(write.mock.calls.at(-1)[0]);
  };
  await expect(send({ method: "status" })).resolves.toEqual({ ok: true, ready: false });
  await expect(
    send({ method: "command", command: ["commands", "list"], requestId: "1" }),
  ).resolves.toMatchObject({ ok: true, requestId: "1", value: expect.any(Array) });
  await expect(send({ method: "script", source: "1", requestId: "2" })).resolves.toMatchObject({
    ok: true,
    requestId: "2",
    value: 1,
  });
  await expect(send({ method: "unknown", requestId: "3" })).resolves.toMatchObject({
    ok: false,
    code: "UNKNOWN_BROKER_METHOD",
    requestId: "3",
  });
  await expect(send("{")).resolves.toMatchObject({ ok: false });
  await expect(send({ method: "shutdown" })).resolves.toEqual({ ok: true });
  expect(close).toHaveBeenCalledTimes(1);
});

test("defaults status readiness when the client has no readiness method", async () => {
  const write = jest.fn();
  await subject('{"method":"status"}', { write }, { client: {} });
  expect(JSON.parse(write.mock.calls[0][0])).toEqual({ ok: true, ready: true });
});

test(
  "reads channel topics through the local broker without flags or a token",
  verifyChannelTopic,
  20000,
);
