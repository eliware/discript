import enforceScope from "./discript-scope.mjs";
import { z } from "zod";
import buildResponse from "../../response.mjs";
import executeInput from "../../../cli/script.mjs";
import withTimeout from "../../../cli/lifecycle.mjs";
import validateTimeout from "../../../cli/lifecycle/validate-timeout.mjs";
import createRequestId from "../../../execution/result.mjs";
import executionFailure from "../../../execution/result/execution/failure.mjs";
import executionSuccess from "../../../execution/result/execution/success.mjs";
import filterCommandOptions from "../../../args/command-options.mjs";

const inputSchema = {
  source: z.string().min(1).optional().describe("Discript source to evaluate."),
  command: z
    .array(z.string().min(1))
    .min(1)
    .optional()
    .describe('Direct Discript command tokens, for example ["guilds", "list"].'),
  commandOptions: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
    .optional()
    .describe("Options for a direct command, such as channel and content."),
  dryRun: z.boolean().optional().describe("Preview without applying mutations."),
  force: z.boolean().optional().describe("Approve destructive operations."),
  keepAlive: z
    .boolean()
    .optional()
    .describe(
      "Keep event handlers and timers active until the MCP request ends; defaults to false for finite MCP calls.",
    ),
  timeout: z
    .number()
    .int()
    .positive()
    .max(300000)
    .optional()
    .describe("Execution timeout in milliseconds."),
  rest: z.boolean().optional().describe("Prefer REST for supported operations."),
};

export default function registerRunDiscript({ mcpServer }) {
  mcpServer.registerTool(
    "run_discript",
    {
      description:
        "Execute one Discript source program or direct Discord command. Prefer dryRun=true before mutations; destructive operations require force=true.",
      inputSchema,
    },
    async (
      {
        source,
        command,
        commandOptions,
        dryRun = false,
        force = false,
        keepAlive = false,
        timeout,
        rest,
      },
      extra = {},
    ) => {
      if ((source === undefined) === (command === undefined)) {
        throw Object.assign(new Error("Exactly one of source or command is required."), {
          code: "MCP_INPUT_REQUIRED",
          exitCode: 2,
        });
      }
      const limits = mcpServer.context?.mcpLimits ?? {};
      const log = mcpServer.context?.mcpLog ?? {};
      const requestId = createRequestId();
      const startedAt = Date.now();
      const mode = source === undefined ? "command" : "source";
      const effectiveTimeout = timeout ?? limits.timeout;
      validateTimeout(effectiveTimeout);
      enforceScope(
        { source, command, dryRun, force },
        { ...extra, mcpAuth: mcpServer.context?.mcpAuth ?? extra.mcpAuth },
      );
      // Direct commands use the CLI spelling. Source execution also uses
      // the camelCase API option when constructing the Discord facade.
      const effectiveRest = source === undefined ? rest !== false : rest === true;
      const options = {
        ...filterCommandOptions(commandOptions),
        dry_run: dryRun,
        dryRun,
        yes: force,
        ...(source !== undefined ? { keep_alive: keepAlive, keepAlive } : {}),
        rest: effectiveRest,
      };
      const input =
        source === undefined
          ? { kind: "command", command }
          : { kind: "source", source, origin: "mcp" };
      const controller = new AbortController();
      let release;
      let outcome;
      log.debug?.({ event: "mcp.execution.started", requestId, mode, dryRun, force, rest });
      try {
        release = await limits.limiter?.acquire?.();
        const scopes =
          mcpServer.context?.mcpAuth?.scopes ??
          extra.mcpAuth?.scopes ??
          extra._meta?.mcpAuth?.scopes;
        const capabilities = Array.isArray(scopes) && scopes.length > 0 ? scopes : undefined;
        const value = await withTimeout(
          executeInput(input, options, {
            runtime: mcpServer.context?.runtime,
            signal: controller.signal,
            capabilities,
            ...(mcpServer.context?.token !== undefined ? { token: mcpServer.context.token } : {}),
          }),
          effectiveTimeout,
          { onTimeout: () => controller.abort() },
        );
        const result = executionSuccess(value, {
          requestId,
          warnings: Array.isArray(value?.warnings) ? value.warnings : [],
          diagnostics: Array.isArray(value?.diagnostics) ? value.diagnostics : [],
        });
        outcome = result;
        const maxOutputBytes = limits.maxOutputBytes;
        if (maxOutputBytes && Buffer.byteLength(JSON.stringify(result)) > maxOutputBytes)
          throw Object.assign(
            new Error(`MCP response exceeded the ${maxOutputBytes}-byte output limit.`),
            { code: "MCP_OUTPUT_LIMIT", exitCode: 1 },
          );
        return buildResponse(result);
      } catch (error) {
        const result = executionFailure(error, { requestId });
        outcome = result;
        return { ...buildResponse(result), isError: true };
      } finally {
        release?.();
        log.info?.({
          event: "mcp.execution.completed",
          requestId,
          mode,
          durationMs: Date.now() - startedAt,
          exitCode: outcome?.exitCode,
          ok: outcome?.ok === true,
          code: outcome?.code,
        });
      }
    },
  );
}
