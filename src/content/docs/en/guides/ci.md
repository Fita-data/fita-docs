---
title: CI
description: Check a fita project on every pull request with GitHub Actions, and fail the build on data that needs attention.
sidebar:
  order: 8
---

A fita project is a folder of YAML files, so it belongs in git, and every change to its rules or decisions can be checked before it is merged.

## What to check

- `fita validate` checks every file of the project and that every source opens. It exits with status 2 on an error.
- `fita run <domain> --fail-on <what>` runs the domain and exits with status 3 when the run leaves something to look at: `review` (pairs waiting for a person), `warnings` (values a pack found wrong) or `conflicts` (merge rules a `never_merge` rule disagreed with). Repeat it for several.
- `fita diagnose <domain> --fail-on critical` exits with status 3 on a critical finding, such as a golden record with two valid tax ids or a placeholder tax id. `--fail-on warning` also fails on warnings.

Exit status 1 is an error while running, such as a source that cannot be read. Every status is in the [commands reference](/fita-docs/en/reference/cli/#exit-status).

## A workflow

`.github/workflows/fita.yml` in the repository of the project:

```yaml
name: fita

on:
  pull_request:
  push:
    branches: [main]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Install fita
        run: |
          curl -LsSf https://github.com/Fita-data/fita/releases/download/v0.1.0/fita-installer.sh | sh
          echo "$HOME/.cargo/bin" >> "$GITHUB_PATH"
      - run: fita validate
      - run: fita run customers --fail-on conflicts
      - run: fita diagnose customers --fail-on critical --mask-personal --out report.html
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: fita-report
          path: report.html
```

Pin the fita version, as here, so a new release does not change your results without a pull request. Pin the actions by commit in a real repository.

## Sources the runner cannot reach

A source in a database the runner cannot reach makes `fita validate` fail. Use `fita validate --offline` to check the files only, and run the domain where the sources are. For data in files, commit a small sample with invented values and point a second project, or a CI-only source, at it.

Secrets, such as a database password, go in the repository's secrets and reach fita as environment variables:

```yaml
      - run: fita run customers --fail-on conflicts
        env:
          FITA_ERP_PASSWORD: ${{ secrets.FITA_ERP_PASSWORD }}
```

## Reviewing decisions in pull requests

Reviewers commit `decisions/<domain>.yaml` like any other file. The workflow above runs the domain with their decisions, so a decision that contradicts another one fails the build before it is merged. See [reviewing](/fita-docs/en/guides/reviewing/#reviewing-in-a-team).
