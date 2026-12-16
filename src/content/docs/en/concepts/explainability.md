---
title: Explainability
description: Ask fita why a golden record has each value, why two records are or are not the same, and what it did with one record.
sidebar:
  order: 4
---

fita never asks you to trust it. `fita explain` reads the last run and answers three questions, without running anything again.

## Why does this golden record look like this?

```sh
fita explain customers cus_00001
```

```text
Golden record cus_00001
Values:
  city        Murcia  from crm/CRM-003 (source(crm, billing))
  email       administracion@pradoluz17.example  from crm/CRM-003 (source(crm, billing))
  legal_name  VIVEROS PRADOLUZ SA  from billing/1000 (source(billing))
  phone       +34670000017  from billing/1000 (most_recent)
  postcode    30001  from billing/1000 (first_non_empty)
  tax_id      A00007294  from billing/1000 (source(billing, crm))
Members:
  billing/1000  city=Murcia, legal_name=VIVEROS PRADOLUZ SA, phone=+34670000017, postcode=30001, tax_id=A00007294
  crm/CRM-003  city=Murcia, email=administracion@pradoluz17.example, legal_name=VIVEROS PRADOLUZ SA, phone=+34670000017, tax_id=A00007294
Links:
  billing/1000 - crm/CRM-003  same_tax_id (confidence 1.00)
    equal(tax_id): A00007294 = A00007294 ✓
    valid(tax_id): A00007294 valid, A00007294 valid ✓
```

- **Values**: each value, the record it came from and the [survivorship](/fita-docs/en/guides/survivorship/) strategy that chose it. `first_non_empty` means no strategy of the list gave a value, so the first member with one did.
- **Members**: the source records in the golden record, with their normalized values.
- **Links**: the pairs that joined them, the rule of each one, and what every condition of the rule saw.

## Why are these two records together, or apart?

```sh
fita explain customers --left clientes/C0001 --right crm_export/CRM-109
```

```text
clientes/C0001 (cus_00001) and crm_export/CRM-109 (cus_00015) are in different golden records
Rules on the pair:
  same_tax_id (merge): they share no key, so the rule does not compare them
    equal(tax_id): B34011270 ≠ B34019844 ✗
    valid(tax_id): B34011270 valid, B34019844 valid ✓
  different_tax_id (never_merge): every condition holds
    different(tax_id): B34011270 ≠ B34019844 ✓
    valid(tax_id): B34011270 valid, B34019844 valid ✓
  similar_name_same_postcode (review): they share no key, so the rule does not compare them
    equal(postcode): 28013 ≠ 28045 ✗
    prefix(legal_name.core, 4): TALLERES BREZAL ≠ TALLERES BREZO ✓
    similarity(legal_name.core) >= 0.9: 0.96 (TALLERES BREZAL | TALLERES BREZO) ✓
```

Every rule is checked on the pair, even when it did not compare them, so you can see which condition to change. Here the names are 96 % alike, but the two valid and different tax ids keep the two companies apart, and that is right. The output goes on with the other rules.

When two records are together through others, the pair answer shows the chain of links between them.

## What happened to this record?

```sh
fita explain customers --record crm/CRM-003
```

```text
Record crm/CRM-003, in golden record cus_00001
  city        Murcia
  email       ADMINISTRACION@PRADOLUZ17.EXAMPLE -> administracion@pradoluz17.example
  legal_name  Viveros Pradoluz S.A. -> VIVEROS PRADOLUZ SA
  phone       670-00-00-17 -> +34670000017  [valid]
  tax_id      es A.00.007.294 -> A00007294  [valid]
Links:
  billing/1000 - crm/CRM-003  same_tax_id (confidence 1.00)
```

Each value as the source had it, what normalization made of it and whether a pack checked it.

## For scripts and agents

`fita explain --output json` gives the same answers as JSON (see [JSON output](/fita-docs/en/reference/json-output/)), and the `explain` tool of [`fita mcp`](/fita-docs/en/guides/ai-agents-mcp/) lets an agent ask the same questions. Personal values are masked in both unless you ask otherwise.
