# Events and handlers

add a handler with `on("eventName") { ... }`. The current payload is available as `event`. Handlers may call Discord methods and other functions. A handler is asynchronous by nature, so errors must be processed or allowed to access the runtime status protocol.

Listeners keep execution alive. One-shot scripts without listeners, timers, or loops stop after their work. Daemon workflows must define an intentional shutdown condition. See [runtime lifecycle](runtime-lifecycle.md) and [daemon workflows](../user-guide/events-and-daemons.md).
