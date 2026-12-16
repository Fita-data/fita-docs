---
title: PostgreSQL
description: Read customers from a PostgreSQL database, with a read-only role, a password kept out of the files and TLS.
sidebar:
  order: 2
---

fita reads PostgreSQL tables, views and queries. It only reads: every read is a transaction that cannot write, and nothing is ever written to the database.

## A role that can only read

Ask fita for the SQL that creates a role with no rights but reading the tables it needs:

```sh run
fita sources grant --engine postgres --role fita_reader --database erp --table ventas.clientes
```

fita prints the SQL and does not run it. Read it, change the password, and have a database administrator run it, such as with `psql -f grant.sql`.

## Add the source

```sh
export FITA_ERP_PASSWORD='the password of fita_reader'
fita sources add 'postgres://fita_reader:${FITA_ERP_PASSWORD}@db.example.internal/erp?table=ventas.clientes'
```

fita connects, reads a sample of rows, suggests the mapping and writes `sources/clientes.yaml`:

```yaml
name: clientes
domain: customers
connector:
  type: postgres
  url: postgres://fita_reader:${FITA_ERP_PASSWORD}@db.example.internal/erp
  table: ventas.clientes
key: id
mapping:
  legal_name: razon_social
  tax_id: nif
```

The file keeps `${FITA_ERP_PASSWORD}`, never the password. A source file with a password written in its URL is an error, and if you give `fita sources add` such a URL, it writes `url: ${FITA_CLIENTES_URL}` instead and tells you to set that variable. `fita validate` says which variables are missing.

## A query instead of a table

```yaml
connector:
  type: postgres
  url: ${FITA_ERP_URL}
  query: |
    select c.id, c.razon_social, c.nif, d.telefono
    from ventas.clientes c
    left join ventas.direcciones d on d.cliente_id = c.id and d.principal
    where not c.baja
```

The query must start with `select` or `with`, and is sent as one statement, so it cannot carry a second one.

## Big tables

fita reads through a cursor, 5000 rows at a time. `fetch_size` changes that. A statement that runs longer than `statement_timeout` (5 minutes by default) is stopped:

```yaml
connector:
  type: postgres
  url: ${FITA_ERP_URL}
  table: ventas.clientes
  fetch_size: 20000
  statement_timeout: 30m
```

Every read appears in `pg_stat_activity` with `application_name` set to `fita` and its version.

## TLS

fita reads `sslmode` in the URL as `psql` does:

| `sslmode` | What it does |
| --- | --- |
| `prefer` (default) | TLS if the server offers it; without it, the source is read unencrypted, with a warning. |
| `require` | TLS always, without checking the certificate. |
| `verify-ca` | TLS with a certificate signed by an authority the system trusts. |
| `verify-full` | As `verify-ca`, and the certificate must be for the host of the URL. |
| `disable` | No TLS. |

Use `verify-full` for a database across a network you do not control. The trusted authorities are those of the operating system.

## Try it locally

The [PostgreSQL example](https://github.com/Fita-data/fita/tree/main/examples/postgres) in the fita repository starts a database with invented customers in Docker and runs fita against it.
