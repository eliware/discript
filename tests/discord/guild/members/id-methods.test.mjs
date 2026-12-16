import subject from "../../../../src/discord/guild/members/id-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("maps member roles", () => {
  const role = { id: "2", name: "member" };
  const api = subject({
    member: { id: "1", roles: { cache: new Map([["2", role]]) } },
    mapCache: (cache, fn) => [...cache.values()].map(fn),
  });
  expect(api).toEqual({ id: "1", username: null, displayName: null, roles: [role] });
});
