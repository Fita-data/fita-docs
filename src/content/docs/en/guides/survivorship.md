---
title: Survivorship
description: Choose which value each attribute of a golden record takes when its records disagree.
sidebar:
  order: 4
---

When the records of a golden record disagree, the `survivorship` section of `rules/<domain>.yaml` says which value wins, attribute by attribute:

```yaml
survivorship:
  tax_id: [valid, most_frequent]
  legal_name: [most_frequent, longest]
  email: [most_recent, most_frequent]
  phone: [valid, most_recent]
  address: [most_recent, longest]
  postcode: [most_frequent]
  city: [most_frequent]
```

Each attribute has a list of strategies. fita tries them in order and keeps the first that gives a value. If none does, it takes the first member with a value, and says so as `first_non_empty`. An attribute without a list works the same way.

## Strategies

| Strategy | Takes the value of | Gives nothing when |
| --- | --- | --- |
| `source(erp, crm)` | the first source in the list that has a value | none of those sources has one |
| `valid` | the first member whose value a pack checked without warnings | no value is valid, or no pack checks the type |
| `most_recent` | the member changed last, by the source's `modified_at` column | no member has a modification date |
| `most_frequent` | the value most members share; a tie goes to the first | never, if any member has a value |
| `longest` | the longest value, in characters; a tie goes to the first | never, if any member has a value |
| `first_non_empty` | the first member with a value | never, if any member has a value |

Members are in a fixed order, the one `fita explain` lists, so the same records always give the same golden record.

`most_frequent`, `longest` and `first_non_empty` always give a value when there is one, so a strategy after them is only reached when no member has a value. Put them last.

## Trusting a system

When one system is the reference for an attribute, name it first:

```yaml
survivorship:
  legal_name: [source(erp), most_frequent]
  email: [source(crm, ecommerce), most_recent]
```

## The most recent value

`most_recent` needs to know when each record last changed. Map that column in each source:

```yaml
# sources/crm.yaml
modified_at: actualizado
```

Members of a source without `modified_at` are not considered by `most_recent`.

## Derived parts

A derived part, such as `address.postcode`, takes its value from the same member as its attribute, so the parts of an address always come from one address. Give the part its own list to choose it separately.

## Seeing the result

`fita explain customers cus_00001` shows each value with the record it came from and the strategy that chose it:

```text
  phone       +34670000017  from billing/1000 (most_recent)
  postcode    30001  from billing/1000 (first_non_empty)
```

`fita export --include provenance` writes the same for every golden record.
