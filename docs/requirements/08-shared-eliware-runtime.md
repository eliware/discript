# Shared Eliware Runtime

Discript must use `/usr/src/eliware/common` for shared application concerns where applicable.

This includes logging, safe serialization, filesystem and path utilities, uncaught-error processing, and signal-aware shutdown. Discript-specific language parsing, runtime behavior, and Discord integration must remain in the Discript project.
