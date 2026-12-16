---
title: Golden record
description: What a golden record is and how fita builds one from your source records.
sidebar:
  order: 1
---

A golden record is the single, trusted version of an entity, such as a customer or a supplier. fita builds it from the source records that describe that entity in your other systems.

## Source records

A source record is one row about an entity in one system. The same customer can appear in your ERP, your CRM and your billing system, each time with slightly different data.

| Record | Name | Tax id | City |
| --- | --- | --- | --- |
| `erp/C0001` | TALLERES BREZAL S.L. | B34011270 | Madrid |
| `crm/CRM-101` | Talleres Brezal SL | | MADRID |
| `billing/1000` | Talleres Brezal, Sociedad Limitada | B-34011270 | |

All three rows describe the same company. The data is invented. Each record has an id made of its source and its key in that source, such as `crm/CRM-101`, so you can always find it again where it came from.

## From source records to a golden record

fita reads the source records, [normalizes](/fita-docs/en/concepts/how-matching-works/#normalization) them, and finds the ones that describe the same entity with your [rules](/fita-docs/en/guides/writing-rules/). For each group it picks a value for every attribute with your [survivorship](/fita-docs/en/guides/survivorship/) strategies and stores the result as a golden record.

| Attribute | Value | From |
| --- | --- | --- |
| `legal_name` | TALLERES BREZAL SL | `erp/C0001` |
| `tax_id` | B34011270 | `erp/C0001` |
| `city` | Madrid | `erp/C0001` |

The golden record has an id, such as `cus_00001`, that stays the same from one run to the next: see [stable ids](/fita-docs/en/concepts/stable-ids/).

## Every value has a source

fita keeps where every value came from and which strategy chose it, and why every record is in its golden record. `fita explain` shows it, and the exports can include it. See [explainability](/fita-docs/en/concepts/explainability/).

## Your decisions win

When the rules are not sure, they leave the pair to a person. Your decisions are kept in `decisions/<domain>.yaml`, a file you can review in git, and they win over the rules on every run. See [reviewing](/fita-docs/en/guides/reviewing/).
