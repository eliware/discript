# Errors and status

Use `throw` for a recoverable script-level failure and `exit(code, message)` for an intentional process result:

```text
if (env.TEST_GUILD == null) {
  exit(2, "set TEST_GUILD")
}
```

`try` returns a status object without silently discarding the failure:

```ds
result = try { throw {code: "INVALID_PLAN", message: "missing channel"} }
catch (error) { error }
finally { print("validation complete") }
```

Loop `break` and `continue` are processed by the evaluator and do not become errors. Unexpected failures also propagate to the CLI's stable error and process exit contract.

Parser failures include a `PARSE_ERROR` code, exit status `3`, and, when available, `details.line`, `details.column`, and `details.offset`. Runtime failures propagated through user-defined functions include a sanitized `details.stack` array with the innermost function first. This gives agents useful script context without exposing host implementation frames.

Use conditionals to branch on check results before a mutation. The CLI reports unexpected exceptions with a nonzero status and a structured error. A script-level status must describe the decision to an agent without hiding a Discord failure.
