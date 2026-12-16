---
title: Use your own data
description: Start a project from an Excel sheet, add a CSV file, check what fita understood and review the pairs it is unsure about.
sidebar:
  order: 3
---

This page starts a project from two exports of the same customers, as they usually arrive: an Excel sheet from an ERP and a CSV file from a CRM. Download them to follow along, or use your own files: [clientes.xlsx](/fita-docs/examples/clientes.xlsx) and [crm_export.csv](/fita-docs/examples/crm_export.csv). All their data is invented.

## Start from the sheet

```sh run
fita init customers --pack es --from clientes.xlsx
```

```text
Source clientes (data/clientes.xlsx), 15 row(s) read:
  Razon social  -> legal_name (company_name), 70%: column name
  CIF           -> tax_id (tax_id), 99%: column name and 93% of values
  Direccion     -> address (address), 70%: column name
  C.P.          -> postcode (code), 100%: column name and 100% of values
  Poblacion     -> city (text), 70%: column name
  Telefono      -> phone (phone), 100%: column name and 100% of values
  Email         -> email (email), 100%: column name and 100% of values
  Not mapped: Codigo (an id of the row), Alta (dates of unknown meaning)
  Key: Codigo
Created project in customers:
  domains/customers.yaml
  sources/clientes.yaml, from data/clientes.xlsx
  rules/customers.yaml with 5 starter rule(s)
```

`--pack es` says the data is Spanish, so fita checks tax ids and phones with the Spanish pack. `--from` reads the sheet and suggests what each column is, from its name and from its values: 93 % of the `CIF` column are valid Spanish tax ids, so it is a tax id. The `Codigo` column has a different value in every row, so it becomes the key of each record.

In a terminal, fita shows the suggestion and asks before writing it. In a script, as here, it takes it.

## Correct the suggestion

The suggestion is written in two files you can edit. `domains/customers.yaml` says what a customer has:

```yaml
name: customers
prefix: cus
attributes:
  - { name: legal_name, type: company_name }
  - { name: tax_id, type: tax_id }
  - { name: address, type: address }
  - { name: postcode, type: code }
  - { name: city, type: text }
  - { name: phone, type: phone, personal: true }
  - { name: email, type: email, personal: true }
```

`sources/clientes.yaml` says where each attribute comes from:

```yaml
name: clientes
domain: customers
connector:
  type: xlsx
  path: data/clientes.xlsx
key: Codigo
mapping:
  legal_name: "Razon social"
  tax_id: CIF
  address: Direccion
  postcode: C.P.
  city: Poblacion
  phone: Telefono
  email: Email
```

Change a type, rename an attribute, or map another column, then run `fita validate` to check the files. One change these files usually need: the sheet kept postcodes as numbers, so `08014` arrived as `8014`. Write `pad: 5` in the `postcode` attribute to put the zero back, as [Lost zeros](/fita-docs/en/guides/csv-and-excel/#lost-zeros) explains. The [configuration reference](/fita-docs/en/reference/config/domain/) lists every key.

## Add the CSV file

```sh run
cd customers
fita sources add ../crm_export.csv
```

```text
Source crm_export (data/crm_export.csv), 11 row(s) read:
  nombre     -> legal_name (company_name), 70%: column name
  nif        -> tax_id (tax_id), 98%: column name and 88% of values
  direccion  -> address (address), 70%: column name
  cp         -> postcode (code), 100%: column name and 100% of values
  ciudad     -> city (text), 70%: column name
  telefono   -> phone (phone), 100%: column name and 100% of values
  correo     -> email (email), 100%: column name and 100% of values
  Not mapped: id (an id of the row)
  Key: id
Added source crm_export to customers:
  sources/crm_export.yaml
  data/crm_export.csv
```

The file is in Latin-1 with semicolons, as Excel in Spanish writes it. fita detected both and mapped its columns to the attributes the project already has.

## See what normalization does

Before a run, look at a few rows as fita will see them:

```sh run
fita sources test crm_export --rows 3
```

```text
tax_id <- nif: 3 value(s), 2 valid
    "" -> "(empty)"
    "A20177333" -> "A20177333"
    "ESB46100525" -> "B46100525"
```

The output goes on with every attribute. Personal values, such as phones and emails, are masked unless you add `--show-personal`. Addresses keep the value as written: fita splits them into parts, such as `C/ Mayor 12` into street type `CALLE`, street `MAYOR` and number `12`, and rules compare those parts. Excel, Parquet and dbt exports have a column for each part, and CSV and JSON with `--include derived`.

## Run and review

```sh run
fita run customers
fita review list customers
```

```text
Found 9 link(s) and built 17 golden record(s), 8 of them from more than one record
...
1 pair(s) of customers waiting for review, highest confidence first:

027a4902051c  clientes/C0015 + crm_export/CRM-111
  rule "similar_name_same_postcode" (confidence 0.8) sent them to review
    attribute   clientes/C0015           crm_export/CRM-111
  * legal_name  AUTOESCUELA SEMAFORO SL  AUTOESCUELA SEMAFORO
  * address     Calle Ancha 9            Av. de Andalucía 40
    postcode    11001                    11001
  * city        Cadiz                    Cádiz
  * phone       +34956000114             +34956000211
  * email       info@semaforo.example    secretaria@semaforo-centro.example
```

26 records are 17 customers. One pair is left to you: the same driving school in the same postcode, with no tax id to tell whether it is one school that moved or two branches. Open `fita review customers` in a terminal to decide pair by pair, or use the commands:

```sh run
fita review accept customers 027a4902051c
fita run customers
```

The decision goes to `decisions/customers.yaml` and wins over the rules on every run. [Reviewing](/fita-docs/en/guides/reviewing/) explains the screen and how to share decisions in git.

## Next

- [CSV and Excel](/fita-docs/en/guides/csv-and-excel/): encodings, separators, lost zeros and sheets.
- [Writing rules](/fita-docs/en/guides/writing-rules/): the five starter rules, and how to change them.
