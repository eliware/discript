import subject from "../../../../../src/discord/guild/channels/webhook/read-create.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
