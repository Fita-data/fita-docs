---
title: Country packs
description: What a country pack does, what the Spanish and United States packs check, and the derived parts rules can use.
sidebar:
  order: 5
---

A tax id, a phone or a company name looks different in every country. A country pack teaches fita how they look in one: how to normalize them, how to check them, and which parts to derive from them. The engine knows no country; everything country specific is in a pack.

## In a project

`fita.yaml` lists the packs the project uses, with their version:

```yaml
name: customers
packs:
  - es@0.1
```

`fita init --pack es` writes that line and copies the pack to `packs/es/`, so the project keeps the pack it was tested with. Each source can say which pack its records use with `pack:`; a record with a `country` attribute uses the pack of its country. Records from a country without a pack are reported with `W_FOREIGN_COUNTRY`.

## What the packs check

| Type | `es` (Spain) | `us` (United States) |
| --- | --- | --- |
| `tax_id` | NIF, NIE, CIF and KLM, with their check digit or letter; `ES` prefix removed; placeholders such as `B00000000` flagged | |
| `company_name` | legal forms (`SL`, `SA`, `SLU`, `SCOOP`, …), stopwords, abbreviations | legal forms (`INC`, `LLC`, `CORP`, …), stopwords, abbreviations |
| `address` | street types in Spanish, Catalan, Galician and Basque; postcodes and their province | |
| `phone` | Spanish numbering plan, international format | US area codes, international format |
| `iban`, `bic` | IBAN check digits, Spanish bank codes from the register of the Banco de España | |
| `amount`, `date` | `1.234,56`, `31/12/2026` | `1,234.56`, `12/31/2026` |

A value the pack checked without warnings is valid, and `valid(x)` holds for it in rules. A value of a type no pack checks is normalized but not checked, and a rule with `valid(x)` on it reports `W_NOT_CHECKED`.

## Derived parts

Some types derive parts that rules and survivorship can use as `<attribute>.<part>`:

| Type | Parts |
| --- | --- |
| `company_name` | `core` (the name without its legal form), `legal_form` |
| `person_name` | `given`, `family`, `initials` |
| `address` | `street_type`, `street`, `number`, `rest`, `postcode`, `city`, `province` |
| `email` | `local`, `domain`, `is_free` |
| `tax_id`, `phone` | `kind`, such as `cif` or `nif`, or `mobile` |

`legal_name.core` is the one you will use most: `FERRETERIA ALMENARA SL` and `Ferretería Almenara` have the same core, `FERRETERIA ALMENARA`.

## More countries

Packs live in their own repository, [fita-packs](https://github.com/Fita-data/fita-packs), so a country can be added without a new fita release. Its README explains how to write one; it is the best place to start contributing.
