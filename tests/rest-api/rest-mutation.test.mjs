import subject from "../../src/rest-api/rest-mutation.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("builds REST mutation routes with optional channel settings", () => {
  expect(
    subject("channels create", {
      guild: "1",
      name: "room",
      type: "voice",
      parent: "2",
      position: "3",
    }),
  ).toEqual({
    method: "POST",
    route: "/guilds/1/channels",
    body: { name: "room", type: 2, parent_id: "2", position: 3 },
  });
  expect(
    subject("channels update", { channel: "1", topic: null, parent: "", position: "2" }),
  ).toEqual({
    method: "PATCH",
    route: "/channels/1",
    body: { topic: null, parent_id: null, position: 2 },
  });
  expect(subject("roles create", { guild: "1", name: "role" })).toEqual({
    method: "POST",
    route: "/guilds/1/roles",
    body: { name: "role" },
  });
  expect(subject("permissions delete", { channel: "1", target: "2" })).toEqual({
    method: "DELETE",
    route: "/channels/1/permissions/2",
    destructive: true,
  });
  expect(subject("permissions set", { channel: "1", target: "2" }).body).toEqual({
    allow: "",
    deny: "",
    type: 0,
  });
  expect(subject("unknown", {})).toBeUndefined();
});
