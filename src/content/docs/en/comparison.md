---
title: Comparison
description: fita next to Splink, Zingg, dedupe and commercial MDM suites, and when each one is the better choice.
sidebar:
  order: 2
---

Entity resolution has good open source tools. They make different bets; this page tries to say plainly when fita is not the right one.

## In short

| | fita 0.1 | Splink | Zingg | dedupe | Commercial MDM |
| --- | --- | --- | --- | --- | --- |
| How it decides | rules you write, with country packs | probabilistic model (Fellegi-Sunter) | machine learning from labelled pairs | machine learning from labelled pairs | rules and models, configured in a product |
| You provide | rules (starters included) | comparisons and blocking | training labels | training labels | a project, often with a vendor |
| Runs as | one binary | Python library on DuckDB, Spark and others | on Spark | Python library | a server or a cloud service |
| Explains each decision | every value and every link | match weights per comparison | limited | limited | varies |
| Stable golden record ids | yes | no, it outputs clusters | no | no | yes |
| Review of uncertain pairs | terminal and YAML in git | your own tooling | labelling tool | console labelling | stewardship screens |
| Normalization per country | packs (Spain, US) | your own | your own | your own | often included |
| Scale today | millions of records on one machine | hundreds of millions with Spark | large, with Spark | up to around a million in memory | large |

## Choose Splink when

- You have data scientists who will tune a probabilistic model, and want match probabilities rather than rules.
- You need to link hundreds of millions of records on Spark or a cloud warehouse.
- Your data is people (names, dates of birth, addresses) in a country fita has no pack for.

In [fita-bench](/fita-docs/en/benchmarks/), Splink with a tutorial setup finds more true pairs on the small dataset than fita without review, and joins look-alike companies fita keeps apart.

## Choose Zingg or dedupe when

- You would rather label examples than write rules, and have someone to do the labelling.
- Your records have no strong identifier, such as a tax id, and the signal is spread over many fields.

## Choose a commercial MDM suite when

- You need workflows with approvals across departments, hierarchies of companies, write-back to source systems, and a web interface for data stewards today.
- You need a vendor's support contract and certifications.

fita plans some of this (see the [roadmap](/fita-docs/en/roadmap/)), but 0.1 is a command line tool.

## Choose fita when

- Your data is companies, customers or suppliers with tax ids, where a wrong merge costs more than a missed one.
- You want to read why two records were joined, change a rule in YAML, and review the change in a pull request.
- You need ids that stay the same between runs, to store them in other systems.
- You want to start from an Excel sheet in five minutes, on a laptop, with no server and no data leaving the machine.
