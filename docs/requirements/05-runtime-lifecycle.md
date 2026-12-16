# Runtime Lifecycle

Finite Discripts must stop automatically after their work is complete.

The runtime must remain active when a script has event listeners, timers, loops, or other ongoing work. Long-running scripts must support intentional shutdown and signal-based shutdown.

The implementation gives two Gateway execution modes:

- A finite invocation creates a runtime for the operation and shuts it down in its finalization path.
- `daemon start` creates a continuous local Gateway broker. The `--broker` option lets commands and scripts use that runtime until `daemon stop` or an explicit broker shutdown.

Gateway startup is bounded and serialized. The runtime checks session limits and cleans up after failed startup. A second broker for the same token fails with `BROKER_ALREADY_RUNNING` without removing the active endpoint. Broker requests have bounded timeouts and report `BROKER_TIMEOUT` or `BROKER_UNAVAILABLE` failures.
