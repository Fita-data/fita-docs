---
title: Writing rules
description: Decide when two records are the same entity, when a person should look, and when they never are, and measure the result.
sidebar:
  order: 3
---

Rules are in `rules/<domain>.yaml`. Each one is a list of conditions and what to do when they all hold. `fita init --from` writes five starter rules that suit most customer and supplier data; this page explains them and how to change them.

## The starter rules

```yaml
domain: customers
version: 1
rules:
  # Two records with the same valid tax id are the same company.
  - name: same_tax_id
    when: [equal(tax_id), valid(tax_id)]
    confidence: 1.0
  # Two valid and different tax ids are never the same company.
  - name: different_tax_id
    when: [different(tax_id), valid(tax_id)]
    action: never_merge
    on_conflict: keep_apart
  # Same email and similar name, sharing words: an agency's email is
  # shared by its clients, whose names only start alike.
  - name: same_email_and_name
    when: [equal(email), similarity(legal_name.core) >= 0.85, token_set(legal_name.core) >= 0.6]
    confidence: 0.9
  # Same phone and similar name, sharing words.
  - name: same_phone_and_name
    when: [equal(phone), valid(phone), similarity(legal_name.core) >= 0.85, token_set(legal_name.core) >= 0.6]
    confidence: 0.85
  # Very similar name in the same postcode: a person should look.
  - name: similar_name_same_postcode
    when: [equal(postcode), prefix(legal_name.core, 4), similarity(legal_name.core) >= 0.9]
    confidence: 0.8
    action: review
```

Read them as sentences. A rule holds when every condition in `when` holds for the two records. The rules use only the attributes your domain has: a domain without `email` gets no email rule.

## Conditions

The [rule functions](/fita-docs/en/reference/rule-functions/) reference lists all twelve. The ones you will use most:

| Condition | Holds when | Use it for |
| --- | --- | --- |
| `equal(tax_id)` | both have the same value | identifiers, emails, phones, postcodes |
| `valid(tax_id)` | a pack checked both values without warnings | never trusting a mistyped or made up identifier |
| `similarity(legal_name.core) >= 0.9` | the names are alike, from 0 to 1 | names and addresses |
| `token_set(legal_name.core) >= 0.6` | most words of the shorter name are in the other | names that add or drop words |
| `prefix(legal_name.core, 4)` | both start with the same 4 characters | a cheap key for names |
| `different(tax_id)` | both have a value and they differ | `never_merge` rules |

Compare names on `legal_name.core`, the name without its legal form, so `TALLERES BREZAL SL` and `Talleres Brezal, Sociedad Limitada` are the same name.

Every rule that can join or review records needs a key: an `equal`, `prefix` or `suffix` condition. Only records that share the key are compared, which keeps runs fast. A rule without one is skipped, and `fita validate` warns about it.

## Actions

- `merge`, the default: the records are the same. `confidence` (0 to 1) is kept on the link and decides which links go first when groups are built.
- `review`: a person decides. Use it for evidence that is suggestive but not enough, such as a similar name in the same postcode.
- `never_merge`: the records are never the same, even through other records. With `on_conflict: keep_apart` it decides alone; with `on_conflict: review`, a merge rule that disagrees sends the pair to a person.

Always add `valid(x)` to a `never_merge` rule on an identifier. Without it, a typo in one tax id would keep two records of the same company apart forever. With it, `fita run` says how many records the rule left unprotected because their value was not valid, so you can fix them at the source.

## Thresholds

Start strict and loosen with evidence. A threshold that is too low joins different companies, which is worse than leaving duplicates: a duplicate costs a second look, a wrong merge sends one company's invoices to another.

To see where a threshold falls, ask about a pair you know:

```sh run
fita init customers --pack es --from clientes.xlsx
cd customers
fita sources add ../crm_export.csv
fita run customers
fita explain customers --left clientes/C0001 --right crm_export/CRM-109
```

```text
  similar_name_same_postcode (review): they share no key, so the rule does not compare them
    equal(postcode): 28013 ≠ 28045 ✗
    prefix(legal_name.core, 4): TALLERES BREZAL ≠ TALLERES BREZO ✓
    similarity(legal_name.core) >= 0.9: 0.96 (TALLERES BREZAL | TALLERES BREZO) ✓
```

`Talleres Brezal` and `Talleres Brezo` are 96 % alike and are not the same company: a name alone is never enough. That is why the name rules also ask for the same email, phone or postcode.

## Measure

After changing a rule, run again and compare:

- `fita run` says how many links each rule made, and how many golden records came out.
- `fita diagnose` shows pairs left for review, golden records with two valid tax ids (`D_CONFLICTS`, which should be 0) and identifiers shared by different companies. See the [data quality report](/fita-docs/en/guides/data-quality-report/).
- `fita review list` shows what you are leaving to people. If it is long, your review rules are too loose.

To measure precision and recall, you need data where the truth is known. [fita-bench](https://github.com/Fita-data/fita-bench) generates it, with the traps real data has, and scores any set of rules against it:

```sh
cargo run --release -p fita-bench-run -- run --dataset small --fita "$(command -v fita)"
```

Copy your rules into `projects/default/rules.yaml` of fita-bench to score them. See [benchmarks](/fita-docs/en/benchmarks/).

## Several conditions of the same kind

A list of conditions means all of them. To say "one of", write two rules with the same action: each makes its own links.
