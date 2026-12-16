---
title: Privacy
description: What fita reads, what it keeps, what it shows and what it never sends anywhere.
sidebar:
  order: 4
---

Master data is personal data more often than not: names of self-employed people, emails, phones, bank accounts. fita is built to work with it on your own machine.

## Nothing leaves your machine

- fita has no telemetry, no usage statistics and no update checks. It contains no HTTP client.
- The only network connections it makes are to the PostgreSQL databases your sources name.
- `fita mcp` talks to the client that started it over stdin and stdout, and opens no port.

## Sources are only read

Files are opened for reading. Every PostgreSQL read is a read-only transaction, rolled back at the end, and `fita sources grant` gives you a role that cannot write anything. Passwords are never written in project files: they come from environment variables.

## What fita keeps

| Where | What | In git? |
| --- | --- | --- |
| `fita.yaml`, `domains/`, `sources/`, `rules/`, `packs/` | configuration, no data | yes |
| `decisions/` | the ids of records you reviewed, your notes and your name | yes, it is meant to be reviewed |
| `data/` | copies of the files you added with `fita init --from` or `fita sources add` | add it to `.gitignore` if the files hold real data, or use `--no-copy` |
| `.fita/` | the last run: the records as read and normalized, links, golden records | no, `fita init` writes a `.gitignore` for it |

`.fita/` holds your data compressed, not encrypted. Protect the project folder as you protect the sources, and delete `.fita/` to remove everything a run kept.

## What fita shows

Attributes marked `personal: true` in the domain are treated as personal data:

| Where | Personal values |
| --- | --- |
| messages, warnings and logs | never shown, also not with `--output json` |
| `fita sources test` | masked, unless `--show-personal` |
| `fita review` | masked until you press `m` |
| `fita mcp` | masked, unless the server runs with `--allow-personal` |
| `fita explain` | shown, for the person who owns the data |
| `fita diagnose` | shown, unless `--mask-personal`, for reports you send to others |
| `fita export` | shown, unless `--mask-personal` |

A masked value keeps its shape and nothing else: `ana.ruiz@correo.example` becomes `a***@c***.example`.

`fita init --from` marks emails and phones as personal. Mark any other attribute that is, such as the names of people:

```yaml
attributes:
  - { name: full_name, type: person_name, personal: true }
```

## Bug reports

When you report a bug, send the output with personal values masked, and never real records: a small file with invented values that shows the problem is the best report.
