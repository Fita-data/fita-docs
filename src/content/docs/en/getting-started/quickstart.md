---
title: Quickstart
description: Run fita on the demo project and see golden records, explanations and a data quality report in five minutes.
sidebar:
  order: 2
---

The demo is a small project that comes inside fita: invented customers of a Spanish company, in a billing system and a CRM. You will build one [golden record](/fita-docs/en/concepts/golden-record/) per customer, ask why it has each value, and export the result.

## Create the demo

```sh run
fita init demo --demo
cd demo
```

```text
Created demo project in demo
Next: fita validate --project demo
```

The folder holds everything a project has. Each file is plain YAML you can read and keep in git:

```text
demo/
  fita.yaml               the project: its name and its country packs
  domains/customers.yaml  what a customer is: its attributes and their types
  sources/billing.yaml    where the billing records are, and which column is which attribute
  sources/crm.yaml        the same for the CRM
  rules/customers.yaml    when two records are the same customer, and which value wins
  data/                   the two CSV files
  packs/es/               the Spanish pack: tax ids, phones, company names
```

## Check the project

```sh run
fita validate
```

```text
Project demo is valid: 1 domain(s), 2 source(s), every source opens
```

## Run it

```sh run
fita run customers
```

```text
Ran customers: 2 source(s), 55 record(s), 2 rule(s)
Read billing: 30 row(s) in 2 ms (UTF-8, separator ";")
Read crm: 25 row(s) in 0 ms (UTF-8, separator ",")
Found 15 link(s) and built 40 golden record(s), 15 of them from more than one record
Golden record ids: 40 new
Rule "same_email" made 3 link(s)
Rule "same_tax_id" made 12 link(s)
Pack es checked: phone 55, tax_id 52
Saved in ./.fita after 39 ms
```

fita read 55 records, normalized their tax ids, phones and names, compared the ones that could be the same customer and joined 15 pairs. 55 records are 40 customers. The result is under `.fita/`; nothing was written to the sources.

## Ask why

```sh run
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

Every value says which record it came from and which strategy chose it, and every link says which rule made it and what each condition saw. [Explainability](/fita-docs/en/concepts/explainability/) has more.

## Export and report

```sh run
fita export customers --format csv --out golden.csv
fita diagnose customers --out report.html
```

```text
Wrote 40 golden record(s) of customers to golden.csv
Your 2 sources hold 55 records for 40 distinct customers: 27 % are duplicates.
  info      D_CROSS_SOURCE  Golden records with records in more than one source (15)
Report in report.html
```

`golden.csv` has one row per customer with the records behind it:

```text
master_id,tax_id,legal_name,email,phone,postcode,city,members,links
cus_00001,A00007294,VIVEROS PRADOLUZ SA,administracion@pradoluz17.example,+34670000017,30001,Murcia,billing/1000 | crm/CRM-003,billing/1000 + crm/CRM-003 by same_tax_id
cus_00002,A00001370,PANADERIA PENALISA SA,administracion@penalisa1.example,+34610000001,08001,Barcelona,billing/1001,
```

`report.html` is one file that opens in any browser, without a server. Open it to see the duplicates by source and the quality of each attribute.

## Next

- [Use your own data](/fita-docs/en/getting-started/your-data/): an Excel sheet and a CSV file, from scratch.
- [How matching works](/fita-docs/en/concepts/how-matching-works/): what happened between reading and the golden records.
