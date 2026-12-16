import "../../test-fixtures/setup-env.mjs";
import { expect, test } from "@jest/globals";
import buildResponse from "../../src/mcp/response.mjs";

test("serializes MCP results with large integers", () => {
  const response = buildResponse({ id: 123n });
  expect(JSON.parse(response.content[0].text)).toEqual({ id: "123" });
});
