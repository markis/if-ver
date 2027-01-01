# AGENTS.md - Developer Guide for AI Coding Assistants

This guide is for AI coding assistants working on if-ver.

## Project Overview

A zero-dependency Node CLI that compares the installed Node version against a
requested one, so scripts run only on the right version.

## Layout

- `index.js` - the CLI.
- `test.js` - tests; `test.yml` runs them on every Node from 0.6 to 26.
- `usage.txt` - help text.

## Build, Test, and Lint Commands

```bash
mise install          # tools pinned in .config/mise.toml
hk check --all        # every check CI runs
hk fix --all          # apply automatic fixes where a step supports them
```

The checks in `.config/hk.pkl` are: `prettier`, `eslint`, `test`. The pre-commit
hook runs the linters without changing files.

## Notes

Keep it dependency-free and compatible with very old Node: no modern syntax in
`index.js`. Run `npm ci` first so the linters exist. Releases publish to npm
with provenance through `publish.yml`.

## Git Workflow

- Main branch: `main`, protected by a ruleset; changes land through
  squash-merged pull requests.
- Commit messages and pull request titles follow Conventional Commits (`feat:`,
  `fix:`, `chore:`, `ci:`, `docs:`).
- CI (`.github/workflows/check.yml`) runs the same hk steps through the shared
  markis/.github hk-check workflow; the status check is `check / hk`.
- Renovate (`.github/renovate.json5`, shared presets from
  markis/renovate-config) opens dependency and tool-version updates.
