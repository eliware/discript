# Documentation style

Describe observable behavior, prerequisites, safety boundaries, and expected output. Prefer short runnable examples and link to the canonical reference without duplicating command tables. Use `.ds` comments for tutorial context, do not secrets or real production IDs.

When behavior changes, update the related spec, user/developer guide, examples index, and release notes. Check relative links and example paths with `npm run docs:check`. Keep headings and filenames stable so agents can find them.
