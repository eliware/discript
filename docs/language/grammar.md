# Grammar

The parser in `src/parser/` is authoritative. Scripts contain statements separated by newlines or semicolons. Blocks use braces. The language supports assignments, functions, returns, conditionals, loops, events, timers, imports, comments, and expressions.

Tokens keep line, column, and source-offset metadata. Syntax errors expose `PARSE_ERROR`, exit status `3`, and location details when a source location is known. This lets agents report the exact failing area without reparsing an hidden error excerpt.

Use the [syntax guide](syntax.md) for a short start and the [reference](reference.md) for normative operators and built-ins. Parser changes must include focused tests and a runnable example.
