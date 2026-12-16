---
title: How matching works
description: What fita does between reading your sources and writing golden records, step by step.
sidebar:
  order: 2
---

A run goes through the same steps every time. Each one is deterministic: the same sources and the same project give the same golden records, with any number of threads.

```text
 sources ──► read ──► normalize ──► find candidate pairs ──► apply rules ──► group ──► choose values ──► golden records
                         │                                       │             │
                    country packs                          review queue   never_merge
                                                          (your decisions win)
```

## Read

fita reads every source of the domain: CSV and other delimited files, Excel and OpenDocument sheets, PostgreSQL tables and queries. Every row becomes a source record with an id such as `crm/CRM-101`. Sources are only read; fita never writes to them.

## Normalization

Each value is cleaned according to the type of its attribute, with the country packs of the project:

| Type | What normalization does | Example |
| --- | --- | --- |
| `tax_id` | removes spaces, dashes and the country prefix; checks the check digit; flags placeholders | `ES B-34011270` → `B34011270`, valid |
| `company_name` | capitals, no accents or punctuation; splits the legal form off | `Ferretería Almenara, S.L.` → `FERRETERIA ALMENARA SL`, with `legal_name.core` = `FERRETERIA ALMENARA` |
| `phone` | international format; checks the numbering plan | `910 000 101` → `+34910000101` |
| `email` | lower case, trimmed | `Pedidos@Brezal.example` → `pedidos@brezal.example` |
| `code` | trimmed; optionally padded with zeros | `8014` → `08014` with `pad: 5` |

A value that fails a check keeps its normalized form and gets a [warning](/fita-docs/en/reference/warnings/), such as `W_INVALID_CHECK_DIGIT` or `W_PLACEHOLDER`. Rules can ask for valid values with `valid(tax_id)`, so a mistyped or made up tax id never joins two companies.

Some types add derived parts that rules can use, such as `legal_name.core` (the name without its legal form), `address.postcode` or `email.domain`. See [country packs](/fita-docs/en/concepts/country-packs/).

## Candidate pairs

Comparing every record with every other one is too slow past a few thousand records. Each rule has at least one key condition, `equal`, `prefix` or `suffix`, and only records that share that key are compared by the rule. `equal(tax_id)` compares records with the same tax id; `prefix(legal_name.core, 4)` compares records whose names start alike.

A key that too many records share, such as a placeholder tax id, makes a group larger than `max_block_size` (5000 by default). That group is skipped and reported with `W_BLOCK_TOO_LARGE`, so one bad value cannot make a run take hours.

## Rules

Every candidate pair is checked against the [rules](/fita-docs/en/guides/writing-rules/) of the domain. A rule holds when all its conditions hold, and then does what its `action` says:

- `merge` (the default): the two records are the same entity. The link keeps the rule's name and its `confidence`.
- `review`: they might be the same; a person decides. The pair goes to the review queue.
- `never_merge`: they are never the same, whatever other rules say. `on_conflict` says whether a disagreement with a merge rule goes to review or keeps them apart.

## Grouping with constraints

Links join records into groups: if A is linked to B and B to C, the three are one golden record. That chain is how matching usually goes wrong, so fita builds groups with the `never_merge` constraints in mind: two records that a `never_merge` rule or a rejected review keeps apart are never in the same group, not even through a chain of other links. The strongest links are kept first.

Accepted reviews are links that always hold; rejected ones are constraints. Both are in `decisions/<domain>.yaml` and win over the rules.

## Choosing values

For each group, fita picks the value of every attribute with the [survivorship](/fita-docs/en/guides/survivorship/) strategies of the domain, and keeps which record each value came from.

## Ids

Each group gets a golden record id. A group that has the same records as before keeps its id, so ids stay the same from one run to the next. See [stable ids](/fita-docs/en/concepts/stable-ids/).

## The result

Everything is saved under `.fita/<domain>/` in the project folder. `fita explain`, `fita review`, `fita diagnose`, `fita export` and `fita mcp` read it; none of them runs the rules again.
