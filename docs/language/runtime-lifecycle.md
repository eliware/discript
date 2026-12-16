# Runtime lifecycle and concurrency

Every finite Discript invocation follows this lifecycle:

1. Load `.env` and the process environment.
2. Select a direct command, file, inline source, or stdin source.
3. Connect the Discord client for script execution.
4. Parse and run the script.
5. Write `print()` and final results using the selected output mode.
6. explicit timers and remove the Discord client.
7. Return the script or runtime exit status.

Shutdown occurs in a finally path when parsing, execution, a Discord request, or a timer callback fails. Scripts can add defer callback cleanup functions. The runtime executes them in last-in, first-out order before it releases listeners, timers, and its Discord runtime.

## Sequential operations

Statements are run in order. A later statement can use a value returned by an earlier operation:

```text
guild = discord.guilds.get(env.TEST_GUILD)
channels = guild.channels.list()
print({guildId: guild.id, channelCount: channels.length})
```

Keep dependent mutations sequential. The Discord adapter may also run asynchronous network work behind each method. The script sees the completed result before these operation dependent statement runs.

## `await`

The language accepts `await` for an expression that produces a promise-like value:

```text
result = await discord.guilds.list()
print(result)
```

Most examples can omit `await` because the evaluator awaits function arguments and statement results at the runtime boundary. Use it when making asynchronous intent explicit in created scripts.

## Parallel work

`parallel()` starts separate operations together and returns an array of results:

```text
results = parallel(
  discord.guilds.list(),
  discord.bot.get()
)
print(results)
```

Run only separate operations in parallel. Do not parallelize mutations that depend on ordering, share a target, or could use too much of the Discord rate limit. If one operation rejects, the combined result rejects and cleanup runs. Use timeout(operation, milliseconds) to limit waiting. Use `retry(callback, attempts, delay)` only for idempotent or explicitly retry-safe work.

`race()` resolves with the first completed operation. `allSettled()` waits for every operation and returns status/value or status/cause records. Both receive -started operation arguments, so use `mapLimit(items, limit, callback)` when processing a collection with bounded concurrency:

```text
reports = mapLimit(channels, 3, channel => discord.channels.get(channel.id))
```

The limit must include Discord rate limits and the cost of the operation. Preserve input order in the returned array.

## Collection helpers

The runtime gives async helpers for agent-friendly collection processing:

```text
names = map(channels, item => item.name)
visible = filter(channels, "type", 0)
total = reduce(numbers, (sum, item) => sum + item, 0)
```

`map()` and `filter()` may run callbacks asynchronously. `reduce()` processes items in order so each accumulator value is available to these operation callback.

## Delays and timers

The sleep(milliseconds) function waits in the current operation. The after() function registers a one-shot callback. The every() function registers a repeating callback:

```text
after(5000, () => print({event: "reminder"}))
every(60000, () => print({event: "heartbeat"}))
```

Timer delays must be positive integer milliseconds. Timers are cleared during shutdown. A timer registration counts as a long-running handler, so the process remains alive until stopped or timed out.

Timer callbacks run asynchronously. Keep callbacks short, catch expected failures, and prevent overlapping mutations from short intervals.

Timer and event registration return processes with `cancel()`:

```text
heartbeat = every(60000, () => print("heartbeat"))
heartbeat.cancel()
listener = on("messageCreate", event => print(event.content))
listener.cancel()
```

Cancellation is idempotent and returns `true` the first time and `false` afterward. Runtime shutdown also clears every remaining registration.

## Event handlers

add a Discord client event with `on(eventName, handler)`. The handler receives the Discord event payload as its argument and the same payload is exposed as the `event` script variable:

```text
on("messageCreate") {
  if (event.author.bot != true) {
    print({author: event.author, content: event.content})
  }
}
```

Registering an event handler keeps the runtime alive. Multiple handlers can be added. Handlers must be idempotent or use their own deduplication if Discord can send a repeated event.

## Timeouts and stopping

Bound any event or timer script used by automation:

```sh
discript monitor.ds --timeout 30000 --output jsonl
```

An expired timeout returns `EXECUTION_TIMEOUT` with process status `6`. A usual exit signal also enters cleanup. Timer and event registrations expose idempotent `.cancel()` processes, and an execution abort cancels remaining registrations before shutdown. Use a bounded process or external stop signal for workflows that must end also when no handler is available.

## Errors in concurrent work

Use `try { ... } catch (error) { ... }` for an expected operation failure and inspect the converted error object. Do not swallow approval, permission, or authentication failures without returning a meaningful status to the caller.

```text
result = try {
  discord.channels.get(env.HEALTH_CHANNEL).send("probe", {dryRun: true})
} catch (error) {
  print({ok: false, error: error})
}
```

An unexpected error stops execution. added timers are cleared and the Discord client is stop before the CLI reports the error.
