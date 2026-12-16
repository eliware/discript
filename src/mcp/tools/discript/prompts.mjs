import { z } from "zod";
export default function registerDiscriptPrompts(mcpServer) {
  mcpServer.registerPrompt(
    "inventory",
    {
      title: "Discord inventory",
      description: "Generate a safe read-only Discord inventory request.",
      argsSchema: { guild: z.string().optional() },
    },
    ({ guild }) =>
      promptMessage(
        `Inventory the Discord server${guild ? ` with guild ID ${guild}` : ""}. Use read-only commands and do not mutate state.`,
      ),
  );
  mcpServer.registerPrompt(
    "safe-mutation",
    {
      title: "Safe mutation",
      description: "Plan a mutation with dry-run and approval steps.",
      argsSchema: { request: z.string(), guild: z.string().optional() },
    },
    ({ request, guild }) =>
      promptMessage(
        `Plan this Discord mutation${guild ? ` in guild ${guild}` : ""}: ${request}. First run with dryRun=true, inspect the result, then require explicit approval before force=true.`,
      ),
  );
  mcpServer.registerPrompt(
    "server-provisioning",
    {
      title: "Server provisioning",
      description: "Generate a repeatable server provisioning plan.",
      argsSchema: { request: z.string(), guild: z.string().optional() },
    },
    ({ request, guild }) =>
      promptMessage(
        `Create a repeatable Discript provisioning script for${guild ? ` guild ${guild}` : " a Discord server"}: ${request}. Include categories, text and voice channels, roles, permission overrides, ordering, welcome content, dry-run validation, and an explicit approval step.`,
      ),
  );
  mcpServer.registerPrompt(
    "rollback",
    {
      title: "Rollback planning",
      description: "Plan a safe rollback for a Discord change.",
      argsSchema: { change: z.string(), guild: z.string().optional() },
    },
    ({ change, guild }) =>
      promptMessage(
        `Design a rollback plan for${guild ? ` guild ${guild}` : " the target Discord server"} after this change: ${change}. Inventory current state first, identify reversible operations, preview every mutation, and require force approval for destructive actions.`,
      ),
  );
  mcpServer.registerPrompt(
    "debugging",
    {
      title: "Discord debugging",
      description: "Generate a read-only diagnostic workflow.",
      argsSchema: { symptom: z.string(), guild: z.string().optional() },
    },
    ({ symptom, guild }) =>
      promptMessage(
        `Diagnose this Discord automation symptom${guild ? ` in guild ${guild}` : ""}: ${symptom}. Start with read-only inventory and permissions checks, collect structured results, and do not mutate anything until the cause is confirmed.`,
      ),
  );
  mcpServer.registerPrompt(
    "script-generation",
    {
      title: "Discript script generation",
      description: "Generate an agent-friendly Discript script.",
      argsSchema: { request: z.string(), guild: z.string().optional() },
    },
    ({ request, guild }) =>
      promptMessage(
        `Generate a Discript script${guild ? ` targeting guild ${guild}` : ""} for: ${request}. Use environment variables for secrets and IDs, capture intermediate results, branch on exit codes, preview mutations, and require explicit force approval for destructive operations.`,
      ),
  );
}
function promptMessage(text) {
  return { messages: [{ role: "user", content: { type: "text", text } }] };
}
