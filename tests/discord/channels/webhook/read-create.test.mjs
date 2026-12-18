import "../../../../test-fixtures/setup-env.mjs";
import { expect, test } from "@jest/globals";
import subject from "../../../../src/discord/channels/webhook/read-create.mjs";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("validates webhook creation and unsupported channels", async () => {
  const deps = {
    channel: { id: "1" },
    requireChannelPermission: () => {},
    requireApproval: () => {},
    mapCache: () => [],
    normalizeWebhook: (value) => value,
  };
  const api = subject(deps);
  await expect(api.list()).rejects.toMatchObject({ code: "WEBHOOKS_UNSUPPORTED" });
  await expect(api.create()).rejects.toMatchObject({ code: "NAME_REQUIRED" });
  await expect(api.create("hook")).rejects.toMatchObject({ code: "WEBHOOKS_UNSUPPORTED" });
  await expect(subject({ ...deps, dryRun: true }).create("hook")).resolves.toMatchObject({
    dryRun: true,
  });
});
