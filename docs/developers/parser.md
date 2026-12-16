# Parser architecture

Parsing is split into focused modules under `src/parser/`: tokenization turns source text into tokens. Token helpers match, inspect, and consume tokens. Statement and expression modules build syntax nodes. Operator parsing processes precedence. Errors include source locations. The `index.mjs` module exposes the public `parse()` entry point.

Keep Discord and environment concerns separate from the parser. Comments are discarded during tokenization, such as `//` line comments and `/* ... */` section comments. Parsing must produce a predictable AST for the evaluator and reject malformed syntax before any side effect is possible.

Add 1:1 tests for every parser module. Include nesting, precedence, async forms, event and timer declarations, malformed delimiters, and comment placement. Update [grammar](../language/grammar.md) and a small example when syntax changes.
