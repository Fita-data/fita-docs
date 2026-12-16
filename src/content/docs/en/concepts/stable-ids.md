---
title: Stable ids
description: How fita gives golden records ids that stay the same between runs, and what happens when records join or split.
sidebar:
  order: 3
---

Every golden record has an id made of the domain's `prefix` and a number, such as `cus_00001`. The id stays the same from one run to the next, so you can store it in other systems, join on it in dbt, or send it in an email.

## How ids are given

On the first run of a domain, golden records are numbered in the order of their first record. On every later run, fita compares the new groups with the old ones:

1. A new group takes the id of the old golden record it shares the most records with.
2. If two new groups want the same id, the one sharing more records gets it; the other gets a new id.
3. A group that shares no records with any old golden record gets the next free number.
4. An old id that no group took is retired, and points to the group that holds most of its old records.

New records joining an existing customer, or a value changing, never change its id.

## When two golden records join

Accepting a review, or a new rule, can put two golden records together. One id keeps going and the other is retired:

```text
Golden record ids: 15 kept, 1 kept with other members, 1 merged into another
```

The retired id still works: `fita explain` and the MCP tools follow it to the golden record that holds its records now, and say so.

```text
Golden record cus_00014 (asked for cus_00017, retired: its records are now here)
```

If a retired id points to an id that is retired later, the first one is pointed straight to the last, so you never follow a chain.

## When one splits

A rejected review or a stricter rule can split a golden record. The part with most of its records keeps the id; the rest get new ones. The run says how many with `split`.

## In dbt and other systems

`fita export --format dbt` writes the table `master_redirect` with every retired id and the id that replaced it. Join on it to keep old references working, as the [dbt guide](/fita-docs/en/guides/dbt/) shows.

## Where they are kept

The history of ids is in `.fita/<domain>/ids.jsonl`. Keep `.fita/` between runs, or the ids start again from `cus_00001`. To number them again on purpose, run `fita run <domain> --reset-ids`; ids stored in other systems stop matching.
