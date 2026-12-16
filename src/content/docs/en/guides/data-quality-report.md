---
title: Data quality report
description: Read the report of fita diagnose, what each finding means and what to do about it.
sidebar:
  order: 9
---

`fita diagnose` turns the last run into a report on the quality of your sources: how many duplicates there are, which tax ids are wrong or made up, and which bank accounts or phones different companies share. It is often the first thing to show someone who doubts the data needs work.

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
fita run customers
fita diagnose customers --out report.html
```

```text
Your 2 sources hold 26 records for 17 distinct customers: 35 % are duplicates.
  critical  D_PLACEHOLDER_TAX_ID  Tax ids that are filler, not real ids (1)
  warning   D_INVALID_TAX_ID  Tax ids a pack found wrong (1)
  warning   D_PENDING_REVIEW  Pairs waiting for review (1)
  info      D_CROSS_SOURCE  Golden records with records in more than one source (8)
  info      D_DUPLICATES  Golden records with more than one record of the same source (1)
  info      D_FORMAT_ISSUES  Values with a warning from normalization (2)
Report in report.html
```

`report.html` is one file, with no server and no internet, that you can send by email. It shows each finding with examples, the overlap between sources, the size of the golden records and how full and valid each attribute is. `--lang es` writes it in Spanish; by default it follows your `LANG`.

## Sharing it

Personal values, such as emails and phones, appear in the report as they are, so the people who own the data can find the records. To send it to someone else, mask them:

```sh
fita diagnose customers --mask-personal --out report.html
```

`--json report.json` also writes the diagnosis as JSON, and `--output json` prints it.

## Findings

| Code | Severity | What it means | What to do |
| --- | --- | --- | --- |
| `D_CONFLICTS` | critical | A golden record holds records with different valid tax ids. | Look at the links with `fita explain`, and add or tighten a `never_merge` rule. It should be 0. |
| `D_SHARED_IDENTIFIER` | critical | Records with different valid tax ids share a bank account, phone or email. | Often an agency or a group of companies; sometimes a fraud signal or a data entry error. Check with the owners. |
| `D_PLACEHOLDER_TAX_ID` | critical | Tax ids such as `B00000000`, typed to fill a required field. | Fix them in the source. Until then, rules with `valid(tax_id)` ignore them. |
| `D_INVALID_TAX_ID` | warning | Tax ids with a wrong check digit or format. | Usually typos. Fix them in the source. |
| `D_PENDING_REVIEW` | warning | Pairs waiting for a person. | `fita review`. |
| `D_EMPTY_FIELDS` | warning | An attribute a rule uses is empty in more than half of a source's records. | Map another column, or accept that the rule will rarely apply to that source. |
| `D_DUPLICATES` | info | Golden records with more than one record of the same source. | Duplicates inside one system: merge them there, too. |
| `D_CROSS_SOURCE` | info | Golden records with records in more than one source. | The customers your systems share. |
| `D_NEVER_MERGE_HITS` | info | Pairs a `never_merge` rule or a rejection kept apart. | Check a few: they show what your rules protect you from. |
| `D_FORMAT_ISSUES` | info | Values with a [warning](/fita-docs/en/reference/warnings/) from normalization. | See the codes and fix the frequent ones at the source. |
| `D_FOREIGN` | info | Records from a country without a pack in the project. | Add the pack if one exists, or accept them unchecked. |
| `D_STALE` | info | Records more than five years old in golden records that have a newer one. | Candidates to archive in the source. |

## In CI

`fita diagnose customers --fail-on critical` exits with status 3 when there is a critical finding, to stop a pipeline on data that should not go further. See [CI](/fita-docs/en/guides/ci/).
