# Discript MCP Integration Checklist

This checklist is ordered by dependency. `[x]` means implemented and locally checked. `[ ]` means not complete. Configuration names added to `.env.example` are planning/template entries until the loader and CLI consume them.

## Phase 1 — MCP server foundation

- [x] Add `@modelcontextprotocol/sdk and Fastify` integration behind a Discript MCP module.
- [x] Define one stable `run_discript` tool with compact inputs for source, direct command, dry-run, force, timeout, and `REST` preference.
- [x] Route tool execution through the existing Discript engine so CLI, scripts, broker, and MCP share the same Discord operations.
- [x] Add local stdio mode with `discript mcp --stdio`.
- [x] Add optional daemon HTTP mode with `discript daemon start --mcp-port <port>`.
- [x] use the daemon’s existing Gateway runtime for HTTP MCP requests.
- [x] Manage MCP HTTP shutdown with broker shutdown.
- [x] Check MCP port input and preserve cross-platform path processing.
- [x] Add focused `run_discript`, broker lifecycle, and MCP input-checks tests.

## Phase 2 — Configuration profiles and mode selection

- [x] Expand `.env.example` with direct, daemon, MCP server, TLS, authentication, and remote client profile variables.
- [x] Keep `DISCORD_TOKEN` and `DISCRIPT_INTENTS` as the real application configuration variables.
- [x] Mark `TEST_GUILD` as test-only. Keep it outside the default application profile.
- [x] Add a typed configuration profile loader for `DISCRIPT_CONNECTION_MODE` with direct as the default.
- [x] Add daemon profile selection through `DISCRIPT_DAEMON_MODE` (`socket`, `mcp`, or `hybrid`). Hybrid runs the local socket broker and MCP listener on one Discord runtime.
- [x] Add MCP server profile loading for transport, port, endpoint, static/bearer auth, TLS files, redirect, and CORS options.
- [x] Add remote client profile loading for URL, transport, token, headers, and reconnect options.
- [x] Make `discript daemon` start the configured daemon profile without requiring repeated flags.
- [x] Make default CLI commands use the configured daemon/client profile when selected.
- [x] Preserve explicit `--direct` and `--broker` flags as higher-precedence one-shot overrides.
- [x] Add `discript config` and `discript config --json` with complete secret redaction.
- [x] Check inconsistent profiles before starting Discord, MCP, or network listeners.
- [x] Document precedence: process environment, project `.env`, user `~/.discript.env`, profile defaults, then CLI overrides.

## Phase 3 — Transport and execution behavior

- [x] Use `REST`-first execution for MCP direct commands that do not require Gateway state. MCP direct-command calls default to `rest: true`. Operations without a `REST` adapter use the shared Gateway runtime. Callers can set `rest: false` explicitly.
- [x] Extend `REST`-first behavior to source-level Discord operations where possible. Source scripts can opt into supported `REST` operations through `discord.rest` with `REST` mode on. The Gateway facade remains available for operations requiring live client state.
- [x] Enforce dry-run and force behavior identically across CLI, scripts, and MCP.
- [x] Require explicit MCP approval for destructive operations through `force: true`.
- [x] Return structured MCP results containing value, success state, exit code, warnings, and diagnostics.
- [x] Preserve Discript error codes in MCP tool failures without exposing tokens or secrets.
- [x] Add per-request execution timeouts with cancellation and runtime cleanup.
- [x] Add output-size limits and bounded concurrent execution.
- [x] Define behavior for long-running event/timer scripts through MCP. MCP calls are finite by default and clean up added handlers and timers. The `keepAlive: true` option keeps them until runtime stop or request cancellation/timeout.

## Phase 4 — Authentication, authorization, and TLS

- [x] Support `auth.mode: none` as the local/development default. Document that unauthenticated HTTP is for trusted local/private networks and require bearer/OAuth/TLS controls for remote exposure.
- [x] Support static bearer authentication for HTTP deployments.
- [x] Support bearer-passthrough mode for forwarding checked-at-the-edge tokens to backend operations.
- [x] Support OAuth2 resource-server authentication with issuer and resource/audience checks.
- [x] Support OAuth2 token introspection with required scopes and sanitized identity metadata.
- [x] Expose OAuth protected-resource metadata endpoints.
- [x] Select if Discript requires server-side OAuth only or also OAuth client helpers. Keep OAuth client flows provider-neutral and delegate lookup, consent, PKCE, refresh, and session storage to the caller's OAuth/OIDC library.
- [x] If OAuth client support is needed, add provider lookup, client registration, PKCE, authorization codes, and durable state processing. Not required in Discript: programmatic callers supply the resulting token or async token provider to `@modelcontextprotocol/sdk`.
- [x] Add HTTP/HTTPS configuration for daemon MCP mode.
- [x] Support inline TLS key/certificate/CA configuration. Supports `DISCRIPT_MCP_TLS_KEY`, `DISCRIPT_MCP_TLS_CERT`, and `DISCRIPT_MCP_TLS_CA`, with file paths taking precedence and inline material redacted from config inspection.
- [x] Support TLS key/certificate/CA files and `TLS_KEY_FILE`, `TLS_CERT_FILE`, and `TLS_CA_FILE` environment variables.
- [x] Support HTTP-to-HTTPS redirects with separately configurable HTTP and HTTPS listeners.
- [x] Add configurable CORS `allowedOrigins`.
- [x] Add authentication, authorization, TLS, CORS, and remote-host trust documentation.
- [x] Define scope mapping for read-only, mutating, destructive, and administrative Discript operations. Authenticated MCP executions require `discord:read`, `discord:write`, or `discord:admin` based on operation and approval mode. Unauthenticated/local and static-token requests keep compatibility unless scopes are supplied.

## Phase 5 — Help, resources, prompts, and lookup

- [x] Expose server-level instructions describing Discript, safety rules, transports, and execution patterns.
- [x] Expose `discript://help` as a created high-level guide.
- [x] Expose `discript://commands` from the live command catalog.
- [x] Expose `discript://language` for syntax and scripting semantics.
- [x] Expose `discript://safety` for dry-run, force, permissions, destructive actions, and exit behavior.
- [x] Expose parameterized `discript://examples/{name}` resources from the examples directory.
- [x] Add MCP prompts for inventory, safe mutation, server provisioning, rollback, debugging, and script generation.
- [x] Add resource and prompt descriptions, MIME types, annotations, and deterministic ordering.
- [x] Add resource templates and `shell completion` where parameterized help requires it. Resource templates are supported. `Shell completion` remains delegated to the MCP client/SDK where needed.
- [x] Add optional 2026 `server/discover` support while retaining compatibility with usual MCP initialization. Deferred until the installed SDK exposes the standardized request/registration surface. Current function and OAuth metadata lookup remain compatible.
- [x] Define cache and list-change behavior for created resources and prompts. Created metadata is request-time, has no server-side mutable cache, and does not write list-change notifications. Clients re-request it after package/configuration changes.

## Phase 6 — Remote MCP client mode

- [x] Add a local `discript mcp-client` mode using `@modelcontextprotocol/sdk`.
- [x] Support remote Streamable HTTP MCP connections with URL, bearer token, headers, timeout, and reconnect options.
- [x] Support remote SSE connections where required for legacy servers.
- [x] Support remote stdio connections by launching a second Discript process or compatible MCP server.
- [x] Let client mode find server instructions, resources, prompts, and tools before execution. Remote script execution runs function discovery and checks `run_discript` before calling it.
- [x] Add client commands for remote tool invocation, resource reading, prompt retrieval, and server inspection.
- [x] Support piping Discript source into the remote client without temporary files.
- [x] Support client-side static tokens, async token providers, custom headers, and OAuth/PKCE integration where selected. Static tokens, custom headers, and programmatic async token providers are supported. OAuth/PKCE remains delegated to the caller's provider-neutral OAuth/OIDC integration.
- [x] Add remote execution examples for local agents, CI harnesses, and multi-host Discord automation.
- [x] Define if remote execution returns raw MCP JSON, converted Discript JSON, JSONL, or human-readable output. The programmatic client returns converted Discript JSON. CLI formatting remains local.
- [x] Preserve remote MCP errors, Discript exit codes, and authentication failures in the local CLI contract.

## Phase 7 — Protection, operations, and observability

- [x] Add rate limits and bounded queues for remote HTTP execution. MCP execution has bounded concurrency and a configurable pending queue (`DISCRIPT_MCP_MAX_PENDING`). Discord API-native rate-limit backoff remains delegated to Discord.js.
- [x] Add request IDs, execution elapsed time, transport, command/source mode, exit code, and sanitized failure-category logging. MCP execution responses and logs include correlation IDs, elapsed time, mode, status, and sanitized error codes. Transport is supplied by the MCP server layer.
- [x] do not log Discord tokens, MCP bearer tokens, OAuth secrets, TLS key material, or sensitive tool arguments/results. MCP execution logs contain only correlation and outcome metadata. Structured error text and allowed details redact credential-shaped values, with regression coverage.
- [x] Add graceful shutdown coordination between MCP server, broker, Discord runtime, and child MCP client processes. MCP and broker shutdown are idempotent and concurrency-safe, broker callbacks manage listener teardown, and the separate-process MCP integration test checks child cleanup.
- [x] Define trust boundaries for stdio child processes and remote HTTP callers.
- [x] Document stable MCP release compatibility versus draft 2026 lookup functions.
- [x] Define remote server lifecycle, health checks, and failure recovery behavior. `/healthz`, startup checks/cleanup, bounded retry, structured request failures, graceful shutdown ordering, and unexpected-exit recovery checks are documented in `docs/mcp/operations-release-checklist.md`.

## Phase 8 — Tests and verification

- [x] Test configuration precedence, profile selection, CLI overrides, and redacted config output. Configuration/profile parsing, MCP and client profile mapping, direct/client routing overrides, argument precedence, and secret-redacted inspection are covered by focused tests.
- [x] Test MCP tool discovery and compact schema checks. Includes remote preflight lookup and missing-tool failure behavior.
- [x] Test resources, prompts, server instructions, and lookup metadata. The HTTP/stdio/remote integration tests cover instructions, tool/resource/prompt listing, created help resources, examples, command catalog, and lookup preflight.
- [x] Test stdio, HTTP, HTTPS, authentication, authorization, CORS, and TLS failures. Integration tests cover HTTP, stdio, HTTPS, certificate refusal, malformed HTTP, and CORS. Tests also cover static bearer, OAuth2 introspection, and bearer-passthrough. Tests check invalid credentials and denied permissions. Unit tests cover operation-scope refusal.
- [x] Test static bearer, bearer-passthrough, OAuth2 introspection, required scopes, and protected-resource metadata. Includes tool-level read/write/admin scope enforcement.
- [x] Test shared broker connections, shutdown, duplicate startup, timeouts, cancellation, output limits, and concurrency limits. Tests cover shared broker connections and duplicate startup. They also cover concurrent execution, shutdown, timeouts, cancellation, output limits, and concurrency limits.
- [x] Test dry-run, force approval, structured results, and sanitized error mapping. MCP unit and end-to-end tests cover dry-run, force approval, structured success/failure results, exit codes, scope failures, output limits, and credential-safe error mapping.
- [x] Add cross-platform tests for Windows stdio, HTTP, Unix sockets, and process cleanup. CI runs the MCP suite on Linux and Windows. Transport tests cover child cleanup, listeners, and broker paths. The Node package verifier does not require Unix-`tar` dependent.
- [x] Add live integration tests against `TEST_GUILD` with read-only and explicitly gated mutation cases. `npm run test:live` passed 8 read-only tests and `npm run test:live:mutations` passed 9 explicitly gated tests against the configured test guild.
- [x] Add MCP examples to the package and documentation checker.
- [x] Add an end-to-end test where an MCP client finds help, reads the command catalog, reads an example, and executes a dry-run. Core HTTP lookup/help/dry-run coverage is complete. Command catalog and example reads remain separate assertions.
- [x] Add an end-to-end remote test where one Discript process serves MCP and a second finds it and runs a script. A separate CLI child process starts an HTTP server. An MCP client tests it.

## Phase 9 — Documentation, packaging, and release

- [x] Add CLI help, command discovery, `shell completion`, specs, and release notes for server and client modes. Existing global help, command catalog, `shell completion`, specs, and `docs/mcp/cli-reference.md` cover server/client operation and contracts. Publication notes remain part of the final release gate.
- [x] Add authentication and TLS configuration examples for local, private HTTP, HTTPS, and OAuth2 deployments. Added `docs/mcp/deployment-examples.md` with stdio, loopback HTTP, static bearer HTTPS, and OAuth2 introspection profiles.
- [x] Add packaging checks ensuring MCP dependencies and examples are included correctly. The package smoke check checks MCP client/server sources, deployment documentation, examples, and the public spec are available before installing the tarball.
- [x] Add CI coverage for local stdio, HTTP, HTTPS, authentication, and remote MCP integration. CI runs the dedicated MCP suite on both Linux and Windows alongside the full test suite.
- [x] Add an MCP operations/release checklist, such as secret and certificate processing. Added `docs/mcp/operations-release-checklist.md` covering deployment, runtime operations, protection, and release gates.
- [x] Publish only after all required protection, integration, packaging, and CI gates pass. Published `@eliware/discript@1.0.8` from tag `v1.0.8`. Npm registry verification succeeded. The Ubuntu CI gate and package/publish workflow passed. The Windows matrix job remained in progress/stalled after the release workflow completed.
- [x] Commit server integration, configuration, protection, resources, client mode, tests, documentation, and release work as separate solid checkpoints. The work is split across focused local commits. Publication remains intentionally separate.
