---
title: CSV and Excel
description: Read CSV files and Excel sheets as they arrive, with odd encodings, separators, lost zeros and several sheets.
sidebar:
  order: 1
---

Exports rarely arrive clean. This page covers what goes wrong with files and how to tell fita about it. The keys are in the [source reference](/fita-docs/en/reference/config/source/).

## Add a file

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
```

`fita sources add` copies the file into `data/` and writes `sources/<name>.yaml` with the mapping it suggests. Add `--no-copy` to read the file where it is, such as a folder another system exports to every night.

## Encodings and separators

fita detects the encoding (UTF-8, Windows-1252, Latin-1) and the separator (`,`, `;`, tab or `|`) of a CSV file from its first bytes, and says what it found:

```text
Read crm_export: 11 row(s) in 0 ms (windows-1252, separator ";")
```

If it guessed wrong, say it in the source:

```yaml
connector:
  type: csv
  path: data/crm_export.csv
  encoding: windows-1252
  separator: ";"
  quote: '"'
```

A file with a title or blank lines above the column names needs `header_row`, counted from 1.

## Lost zeros

A spreadsheet that stored postcodes as numbers turned `08014` into `8014`. Tell the domain how wide the code is:

```yaml
attributes:
  - { name: postcode, type: code, pad: 5 }
```

`pad` adds zeros on the left to values made only of digits. Phones and tax ids do not need it: their packs already know their length.

## Check before you run

```sh run
fita sources test crm_export --rows 5
```

`fita sources test` reads the first rows and shows each value as the file has it and as fita will use it, with the warnings a pack gives. It writes nothing. Personal values are masked unless you add `--show-personal`.

## Several sheets

fita reads the first sheet with data unless you name one. Name it by its name or by its position, from 1:

```yaml
connector:
  type: xlsx
  path: data/clientes.xlsx
  sheet: Clientes
  header_row: 3
  range: A3:K2000
```

`range` reads only those cells, for a sheet with totals or notes around the table. To read two sheets of one workbook, add two sources with `--sheet`, each with its own name:

```sh
fita sources add ../workbook.xlsx --sheet Clientes --name erp_clientes
fita sources add ../workbook.xlsx --sheet Proveedores --name erp_proveedores --domain suppliers
```

`type: xlsx` also reads `.xlsm`, `.xls` and `.ods` files.

## The key of each record

Each source needs a column with a different value in every row, such as a customer code. `fita init` and `fita sources add` suggest one; change it with `--key` or the `key:` line. Without such a column, `key: _row` numbers the rows from 1, but then a record's id changes when a row is added above it, so decisions and ids may point to other records. `fita validate` warns about it.

## Columns to join

When one attribute is spread over several columns, join them:

```yaml
mapping:
  address: { concat: [tipo_via, calle, numero], separator: " " }
```

Empty columns are skipped, so there are no double spaces.
