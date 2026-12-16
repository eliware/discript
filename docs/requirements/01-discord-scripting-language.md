# Discord Scripting Language

Discript must be a scripting language intended for example for programmatic interaction with Discord.

The language must remain small and approachable while exposing Discord functionality through a standard library and object model.

The core language contract includes:

- assignments, literals, arrays, objects, member access, and function calls
- shared `fn` declarations, `return`, imports, and callback expressions
- `if`/`else`, bounded `while`, and bounded `for (... in ...)` blocks
- arithmetic, relational, logical, unary, and grouped expressions with predictable precedence
- `on`, `every`, and `after` declarations for runtime integrations
- `//` and `#` line comments so created scripts can describe intent.

Discord operations are exposed as ordinary values and functions. The language runtime remains responsible for parsing, execution, scope, errors, and control flow. The Discord layer remains responsible for API calls and safety policy.
