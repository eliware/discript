import { VERSION } from "../../help.mjs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import registerDiscriptInfo from "../tools/discript/info.mjs";
import registerRunDiscript from "../tools/run/discript.mjs";

export default function createServer(context) {
  const server = new McpServer({ name: "discript", version: VERSION });
  server.context = context;
  registerDiscriptInfo({ mcpServer: server });
  registerRunDiscript({ mcpServer: server });
  return server;
}
