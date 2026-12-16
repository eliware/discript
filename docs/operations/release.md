# Release

Release setup must include:

```sh
npm test
npm run lint
npm run package:check
npm audit --omit=dev --audit-level=moderate
npm pack --dry-run
```

Update the package version, release notes, and related documentation when the release requires a new version.
Check that the packed artifact includes the README, examples, specs, and runtime files.

The GitHub workflow runs validation on Ubuntu. The Knit deployment runs tests on the development host.
These workflows do not publish the npm package or create a Git tag.

After you receive release approval, follow the approved publishing process and create the matching `v*` tag.
Verify the published package in a clean installation.
