---
title: dbt
description: Use golden records in dbt, with DuckDB reading the export in place or with the tables loaded into PostgreSQL, and the fita-dbt package.
sidebar:
  order: 6
---

`fita export --format dbt` writes the result of a domain as three tables. Your dbt models join your facts to them to get one customer per real customer.

## The export

```sh run
fita init demo --demo
cd demo
fita run customers
fita export customers --format dbt --out ../fita_export --csv
```

```text
Wrote 40 golden record(s) of customers to ../fita_export
  ../fita_export/customers_master.parquet
  ../fita_export/customers_master.csv
  ../fita_export/customers_crossref.parquet
  ../fita_export/customers_crossref.csv
  ../fita_export/master_redirect.parquet
  ../fita_export/master_redirect.csv
  ../fita_export/README.txt
```

| Table | Columns |
| --- | --- |
| `customers_master` | `master_id`, one column per attribute, one per derived part (`legal_name_core`, `tax_id_kind`, …), `member_count`, `updated_at` |
| `customers_crossref` | `source`, `source_id`, `master_id`, `valid_from`, `valid_to`; the current rows have no `valid_to` |
| `master_redirect` | `old_master_id`, `new_master_id`, `redirected_at`; `new_master_id` is always an id in use |

`--csv` also writes each table as CSV, to load it into a database. The tables are named after the domain, so a `suppliers` domain writes `suppliers_master` and `suppliers_crossref`.

## The fita-dbt package

[fita-dbt](https://github.com/Fita-data/fita-dbt) declares the tables as a source named `fita` and has two macros that follow `master_redirect`, so a join never lands on a retired id. Add it to `packages.yml` and run `dbt deps`:

```yaml
packages:
  - git: "https://github.com/Fita-data/fita-dbt"
    revision: v0.1.0
```

Then tell it where the tables are.

### With DuckDB, reading the Parquet files

No loading: point the source at the files with an override in your project, such as `models/fita.yml`:

```yaml
version: 2

sources:
  - name: fita
    overrides: fita_dbt
    meta:
      external_location: "fita_export/{name}.parquet"
```

The path is relative to the folder you run dbt from.

### With PostgreSQL

Create the tables and load the CSV files, for example with `psql`:

```sql
create schema fita;
-- The columns of customers_master follow the attributes of your domain:
-- copy them from the header of customers_master.csv. These are the demo's.
create table fita.customers_master (
    master_id text primary key, tax_id text, legal_name text, email text, phone text,
    postcode text, city text, tax_id_kind text, legal_name_core text,
    legal_name_legal_form text, email_local text, email_domain text,
    email_is_free text, phone_kind text, member_count bigint, updated_at timestamptz
);
create table fita.customers_crossref (
    source text, source_id text, master_id text, valid_from timestamptz, valid_to timestamptz
);
create table fita.master_redirect (
    old_master_id text primary key, new_master_id text, redirected_at timestamptz
);
\copy fita.customers_master from 'fita_export/customers_master.csv' with (format csv, header)
\copy fita.customers_crossref from 'fita_export/customers_crossref.csv' with (format csv, header)
\copy fita.master_redirect from 'fita_export/master_redirect.csv' with (format csv, header)
```

and name the schema in `dbt_project.yml`:

```yaml
vars:
  fita_schema: fita
```

## Join your facts

`fita_master_id` gives the golden record of a source id:

```sql
select
    invoices.*,
    {{ fita_dbt.fita_master_id('customers', "'billing'", 'invoices.customer_id') }} as customer_id
from {{ ref('stg_invoices') }} as invoices
```

The second argument is a SQL expression: a quoted literal such as `"'billing'"`, or a column when the facts come from several systems. Unknown source ids give `null`.

`fita_source_ids` goes the other way: after a `from`, it adds one row per source id of a golden record, even when you give it a retired id.

```sql
select customers.master_id, ids.source, ids.source_id
from {{ ref('dim_customer') }} as customers
{{ fita_dbt.fita_source_ids('customers', 'customers.master_id', alias='ids') }}
```

## After each run

Run fita, export again, and build:

```sh
fita run customers && fita export customers --format dbt --out ../fita_export
dbt build
```

Golden record ids are [stable](/fita-docs/en/concepts/stable-ids/), so tables keyed on `master_id` keep working. A golden record that joined another one is in `master_redirect`, and the macros follow it.

A standalone example, with no package, is in [examples/dbt](https://github.com/Fita-data/fita/tree/main/examples/dbt) of the fita repository.
