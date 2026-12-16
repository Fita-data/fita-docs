---
title: Install
description: Install fita on macOS, Linux or Windows, check it works and turn on shell completions.
sidebar:
  order: 1
---

fita is one binary with no dependencies. Pick the way that suits your machine.

| | |
|---|---|
| Homebrew (macOS, Linux) | `brew install fita-data/tap/fita` |
| macOS and Linux | `curl -LsSf https://github.com/Fita-data/fita/releases/latest/download/fita-installer.sh \| sh` |
| Windows (PowerShell) | `powershell -ExecutionPolicy Bypass -c "irm https://github.com/Fita-data/fita/releases/latest/download/fita-installer.ps1 \| iex"` |
| Cargo (Rust 1.89 or later) | `cargo install fita --locked` |
| Docker | `docker run --rm -v "$PWD:/project" ghcr.io/fita-data/fita --help` |

The installers put `fita` in `~/.cargo/bin` (on Windows, `%USERPROFILE%\.cargo\bin`) and add it to your `PATH`. Open a new terminal afterwards.

Every release also has archives for each platform on the [releases page](https://github.com/Fita-data/fita/releases), with SHA-256 sums and build attestations you can check with `gh attestation verify <file> --repo Fita-data/fita`.

## Check it works

```sh run
fita --version
```

```text
fita 0.1.0 (abc1234 2026-12-16)
```

It prints the version, then the commit and the date of the build. Add that line to any bug report.

## With Docker

The image is small and runs as a user without privileges. Mount your project folder on `/project`, which is the working folder of the image:

```sh
docker run --rm -v "$PWD:/project" ghcr.io/fita-data/fita init demo --demo
docker run --rm -v "$PWD:/project" -w /project/demo ghcr.io/fita-data/fita run customers
```

On Linux, add `--user "$(id -u):$(id -g)"` so the files it writes are yours.

## Shell completions

Homebrew and the release archives install them already. Otherwise, write them for your shell:

```sh
fita completions bash > ~/.local/share/bash-completion/completions/fita
fita completions zsh > "${fpath[1]}/_fita"
fita completions fish > ~/.config/fish/completions/fita.fish
fita completions powershell >> $PROFILE
```

## Next

Run the [quickstart](/fita-docs/en/getting-started/quickstart/) to see fita work on a demo project in five minutes.
