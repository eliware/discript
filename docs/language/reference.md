# Language reference

This is the concise normative reference for the implemented language. The parser in `src/parser/` remains authoritative when syntax and prose disagree.

## Script shape

A script is a sequence of statements. Blocks use `{` and `}`. Statements may be separated by newlines or semicolons. Control-flow bodies are blocks.

```text
name = "discript"
if (name == "discript") {
  print(name)
}
```

## Values and operators

Values include `null`, booleans, numbers, strings, arrays, objects, functions, and converted Discord results. Discord snowflake IDs are strings.

The operators have this order from lowest to highest precedence: `??`, `||`, `&&`, equality, relational operators, sums, products, and powers. Unary operators include `!` and `-`. Member access, indexes, and calls have higher precedence. Indexes can contain expressions.

Compound assignments `+=`, `-=`, `*=`, `/=`, and `%=` update an existing variable, member, or index. `??` returns its right side only when the left side is `null`. An unknown identifier is also an error.

Conditional expressions use `test ? consequent : alternate` and run only the selected branch. Optional access uses `?.`, `?.[index]`, and `?.()`. It returns a missing value when the receiver or callable is null-like. Ordinary access through a null value raises a runtime error.

Array expressions support copy elements (`[...items]`), and object expressions support copy properties (`{...defaults, mode: "safe"}`). Copy creates a new value and does not mutate its source.

Destructuring assignments use array or object patterns on the left side. A `rest` pattern captures the remaining values or properties. Destructuring sets ordinary script variables and returns the source value.

```text
settings = {name: "general", position: 0}
names = ["rules", "welcome", "general"]
settings["name"] = names[0]
```

## Variables and functions

Assignment binds or updates a variable. Functions use fn name(parameters) { ... }. The return statement exits with a value.

```text
fn preview(name) {
  return {name: name, dryRun: true}
}
print(preview("staging"))
```

## Control flow

```text
if (condition) {
  print("yes")
} else {
  print("no")
}
for (item in items) {
  print(item)
}
while (condition) {
  // update condition inside the block
}
```

## Events and async values

Discord methods return values that can be set and passed to later operations. Keep dependent operations in order. Event callbacks use `on("eventName") { ... }`. The current payload is available as `event` and keeps the process alive until shutdown or `--timeout`.

```text
on("messageCreate") {
  print({author: event.author, content: event.content})
}
```

## Environment and runtime helpers

```text
guildId = env.TEST_GUILD
tokenMode = env.get("DISCRIPT_MODE")
env.set("DISCRIPT_LAST_RUN", "agent")
env.clear("DISCRIPT_LAST_RUN")
```

Built-ins include `print(value)`, `exit(code, message)`, `env`, `args`, `defer callback`, `length`, `keys`, `values`, `range`, `now`, `race`, `allSettled`, `mapLimit`, `timeout`, `retry`, `language`, `capabilities`, `on`, `every`, `after`, and the `discord` API root. Environment values are strings or missing/null-like values. Registration helpers return cancellable processes. `language.version`, `language.supports(feature)`, and `language.requireVersion(version)` support runtime compatibility checks. See the [standard library](standard-library.md) for helper contracts.

## Operation options and errors

Mutating methods accept options where supported:

```text
guild.channels.create("preview", {type: "text", dryRun: true})
guild.roles.create("Moderator", {force: true})
```

`dryRun: true` previews without changing Discord. `force: true` authorizes script-level guarded operations. Use `exit(2, "message")` for intentional invalid input. Unexpected errors must propagate to the CLI so it can write its stable code and process status.
