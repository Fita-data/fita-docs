---
title: Instalar
description: Instala fita en macOS, Linux o Windows, comprueba que funciona y activa el autocompletado.
sidebar:
  order: 1
---

fita es un solo binario sin dependencias. Elige la forma que mejor encaje con tu equipo.

| | |
|---|---|
| Homebrew (macOS, Linux) | `brew install fita-data/tap/fita` |
| macOS y Linux | `curl -LsSf https://github.com/Fita-data/fita/releases/latest/download/fita-installer.sh \| sh` |
| Windows (PowerShell) | `powershell -ExecutionPolicy Bypass -c "irm https://github.com/Fita-data/fita/releases/latest/download/fita-installer.ps1 \| iex"` |
| Cargo (Rust 1.89 o posterior) | `cargo install fita --locked` |
| Docker | `docker run --rm -v "$PWD:/project" ghcr.io/fita-data/fita --help` |

Los instaladores dejan `fita` en `~/.cargo/bin` (en Windows, `%USERPROFILE%\.cargo\bin`) y lo añaden al `PATH`. Abre un terminal nuevo después.

Cada versión tiene también archivos para cada plataforma en la [página de versiones](https://github.com/Fita-data/fita/releases), con sumas SHA-256 y atestaciones de compilación que puedes comprobar con `gh attestation verify <fichero> --repo Fita-data/fita`.

## Comprueba que funciona

```sh run
fita --version
```

```text
fita 0.1.0 (abc1234 2026-12-16)
```

Muestra la versión y, después, el commit y la fecha de la compilación. Incluye esa línea en cualquier aviso de error.

## Con Docker

La imagen es pequeña y se ejecuta con un usuario sin privilegios. Monta la carpeta del proyecto en `/project`, que es la carpeta de trabajo de la imagen:

```sh
docker run --rm -v "$PWD:/project" ghcr.io/fita-data/fita init demo --demo
docker run --rm -v "$PWD:/project" -w /project/demo ghcr.io/fita-data/fita run customers
```

En Linux, añade `--user "$(id -u):$(id -g)"` para que los ficheros que escribe sean tuyos.

## Autocompletado

Homebrew y los archivos de cada versión ya lo instalan. Si no, escríbelo para tu shell:

```sh
fita completions bash > ~/.local/share/bash-completion/completions/fita
fita completions zsh > "${fpath[1]}/_fita"
fita completions fish > ~/.config/fish/completions/fita.fish
fita completions powershell >> $PROFILE
```

## Siguiente paso

Sigue la [guía rápida](/fita-docs/es/getting-started/quickstart/) para ver fita en marcha con un proyecto de ejemplo en cinco minutos.
