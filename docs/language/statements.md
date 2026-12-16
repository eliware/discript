# Statements

Statements include assignment, function declarations, `return`, `if`/`else`, `for`, `while`, `break`, `continue`, `throw`, `defer`, event and timer registration, imports, and expression statements. Blocks use `{}` and can contain asynchronous Discord operations in sequence.

Use `break` and `continue` only inside loops.

Use throw to create a recoverable failure. Process it with try, catch, and finally.

Defer registers a zero-argument cleanup function. The runtime runs callbacks in last-in, first-out order during shutdown, on errors and explicit exits. For Discord mutations, pass dry-run or approval options deliberately. Preserve the result when later branches require it.

See the [control-flow example](../../examples/fundamentals/control-flow-safety.ds) and [deferred cleanup example](../../examples/fundamentals/deferred-cleanup.ds).

# Function scope and closures

Function calls receive a new local scope for parameters and variables created
inside the function. A nested function captures the lexical scope where it was
declared, so assignments to an existing outer binding save between calls:

```ds
fn counter(start) {
  current = start
  fn next() { current += 1; return current }
  return next
}

next = counter(0)
print(next()) // 1
print(next()) // 2
```

This is useful for stateful formatters, throttlers, and small resource handlers.
workflows. Parameters and new local variables remain separate from the caller.
