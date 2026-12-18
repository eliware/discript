# Events and handlers

Add a handler with `on("eventName") { ... }`. The current payload is available as `event`. Handlers may call Discord methods and other functions.

If an event or timer handler fails, Discript returns the error to the caller and cleans up the script's registrations.
Use a `try` expression in the handler to capture errors.

Listeners keep execution alive. One-shot scripts without listeners, timers, or loops stop after their work. Daemon workflows must define an intentional shutdown condition. See [runtime lifecycle](runtime-lifecycle.md) and [daemon workflows](../user-guide/events-and-daemons.md).
