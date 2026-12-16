---
title: Reviewing
description: Decide the pairs the rules leave to a person, in the terminal or with commands, and keep the decisions in git.
sidebar:
  order: 5
---

Rules with `action: review`, and conflicts between rules, leave pairs of records for a person. Your decisions are written to `decisions/<domain>.yaml` and win over the rules on every later run.

## In the terminal

```sh
fita review customers
```

The screen shows one pair at a time: the two records side by side, the values that differ marked, and the rule that sent them. Press a key:

| Key | What it does |
| --- | --- |
| `a` or `y` | same entity: they join on the next run |
| `r` or `x` | different entities: they stay apart |
| `s` or `→` | skip: the pair stays pending |
| `←` | back to the previous pair |
| `n` | write a note for the next decision |
| `u` | undo the last decision of this session |
| `e` | explain the pair: every rule on it |
| `/` | filter by rule or by text in the values |
| `v` | values as read or normalized |
| `m` | show or mask personal data |
| `?` | help |
| `q` or `Esc` | quit |

Personal values are masked until you press `m`. Each decision is saved as you make it, so quitting loses nothing. Quit, then run the domain to apply them, or start with `fita review customers --rerun` to run it when you quit.

## With commands

For scripts, or a terminal without a screen:

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
fita run customers
fita review list customers
fita review reject customers 027a4902051c --note "two branches, checked by phone"
fita run customers
```

`fita review list` prints each pair with its id. `accept` and `reject` take that id, or any two records with `--left` and `--right`, even a pair no rule sent to review:

```sh
fita review accept customers --left billing/7 --right crm/C-12 --note "same company, new name"
```

## The decisions file

```yaml
domain: customers
decisions:
  - left: "clientes/C0015"
    right: "crm_export/CRM-111"
    verdict: reject
    rule: "similar_name_same_postcode"
    at: "2026-12-16T09:30:00Z"
    by: "Ana Ejemplo"
    note: "two branches, checked by phone"
```

`by` is your git `user.name`, or your user name outside git. Decisions name records, not golden records, so they keep their meaning when ids change.

- An accepted pair is always joined, whatever the rules say.
- A rejected pair is never joined, not even through other records.
- A decision about a record the run did not read, such as one deleted from its source, is stale: `fita run` counts it, keeps it, and applies it again if the record comes back.
- A decision that contradicts another, such as accepting a pair that a rejected pair keeps apart, is refused with `invalid_decision`.

## Reviewing in a team

The decisions file is plain YAML, one entry per decision, each new one at the end, so it works well in git:

1. Each reviewer works on a branch and runs `fita review`.
2. They commit `decisions/customers.yaml` and open a pull request.
3. Someone else reads the diff: every decision has its records, its verdict and its note.
4. CI runs `fita validate` and `fita run`, as in [CI](/fita-docs/en/guides/ci/).

When two branches add decisions at the same time, git may show both new blocks at the end of the file as a conflict: keep both. `fita validate` checks the result.
