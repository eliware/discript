# Variables and environment

Assignment binds a value for later statements. `env` exposes the Node process environment and is the preferred method to prevent hardcoding tokens, guild IDs, channel IDs, and deployment modes.

The `args` array contains values after a script file, inline `-e` expression, or stdin invocation. This lets you share a script without embedding target IDs:

```sh
discript examples/inspect.ds "$TEST_GUILD" preview
```

```ds
guildId = args[0]
mode = args[1] ?? "read-only"
print({guild: guildId, mode: mode})
```

## JSON serialization

Scripts use the constrained `json` helper for machine-readable payloads:

```ds
payload = {guild: env.TEST_GUILD, approved: false}
encoded = json.stringify(payload)
decoded = json.parse(encoded)
print(decoded)
```

`json.stringify(value)` returns a JSON string and `json.parse(text)` returns a
script value. Invalid JSON raises a usual runtime error. The full JavaScript
`JSON` global is intentionally not exposed.

## Functions

Hosts may limit Discord mutations with `DISCRIPT_CAPABILITIES`, a comma-separated
list such as `discord:read,discord:write`. Scripts can inspect the active policy:

```ds
print({allowed: capabilities.list(), canWrite: capabilities.has("discord:write")})
capabilities.require("discord:read")
```

Read-only previews do not require write access. Approved ordinary mutations require
`discord:write`. Approved destructive operations require `discord:admin`.
If no policy is configured, the direct CLI preserves its default behavior.
Set the policy to control Discord operations.

The policy controls Discord operations. Scripts can also read and write the process environment and import files.
Run scripts only when the caller has the same authority as the process.
