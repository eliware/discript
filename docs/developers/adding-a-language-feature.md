# Adding a language function

A language function usually crosses five layers: tokenization, parsing, execution, Discord/runtime integration, and user-facing examples. Start with the related specification page and select if the function is syntax, a built-in operation, or a transport topic.

For syntax, update the focused modules under `src/parser/` and preserve the public `parse()` entry point. Add parser tests for valid forms, precedence, malformed input, and useful source locations. The tokenizer supports both `//` line comments and `/* ... */` section comments. Keep comments transparent to the AST.

For runtime behavior, add the smallest evaluator or command function, define its result and error contract, and test dry-run, approval, and cleanup behavior when applicable. Add at least one concise `.ds` example and link it from the related guide.

Complete by running the full test suite and documentation checker. Examine compatibility with stdin scripts, JSON output, socket mode, and MCP mode before calling the function complete.
