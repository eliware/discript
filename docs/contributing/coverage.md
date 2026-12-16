# Coverage

Coverage is a signal that the language and CLI behavior are tested. It is not a replacement for meaningful assertions. Run the focused test file while developing, then use the repository-wide commands before a checkpoint:

```bash
npm test
npm run test:gaps
```

The `test:gaps` report identifies uncovered statements, branches, functions, and lines. Focus on externally observable behavior, error paths, safety gates, parser alternatives, and cleanup paths. Use the coverage report after a suite run. Test public exports through their consumers.

Keep tests in the 1:1 module layout described in [tests](tests.md). Do not add tests solely to increase coverage. Unit tests must not depend on a home .env file, a live Discord guild, or network access. Use explicit integration workflows for live test-guild checks.

Examples and docs are checked separately with `npm run docs:check`. A complete coverage run does not prove that examples or links are current.
