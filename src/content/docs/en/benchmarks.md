---
title: Benchmarks
description: How accurate and fast fita 0.1 is on synthetic data with known truth, compared with Splink, and how to reproduce it.
sidebar:
  order: 1
---

Matching quality is measured with [fita-bench](https://github.com/Fita-data/fita-bench). It makes up Spanish companies, spreads them over four sources with the errors real master data has, runs fita with its starter rules and scores the result against the truth. Every pull request to fita is checked against it.

All the data is synthetic: the numbers say how fita does on errors its authors thought of, not on yours. Run it on a sample of your own data with known answers before trusting any number.

## Accuracy

Pair metrics count the pairs of records put in the same golden record. "Unreviewed" treats the pairs fita leaves for review as not joined; "perfect review" as if each were decided right. Trap pairs are different companies made to look alike, such as twins with almost the same name and another tax id: joining one is the worst mistake.

| Dataset | Tool | Precision | Recall | F1 | Trap pairs joined |
| --- | --- | --- | --- | --- | --- |
| small, 10,003 records | fita, unreviewed | 0.973 | 0.948 | 0.961 | 0 of 896 |
| small | fita, perfect review | 0.972 | 0.971 | 0.972 | — |
| small | Splink 4.0.17 | 0.972 | 0.970 | 0.971 | 37 of 896 |
| medium, 200,002 records | fita, unreviewed | 0.977 | 0.952 | 0.964 | 0 of 10,013 |
| medium | fita, perfect review | 0.976 | 0.972 | 0.974 | — |
| medium | Splink 4.0.17 | 0.954 | 0.967 | 0.960 | 625 of 10,013 |
| large, 1,000,001 records | fita, unreviewed | 0.977 | 0.952 | 0.964 | 1 of 49,978 |

fita leaves 3 to 5 % of records in a review pair. On `small`, Splink finds more true pairs than fita without review, and joins 37 trap pairs fita keeps apart.

## Speed and memory

On an Apple M4 Pro laptop:

| Dataset | fita `run` | Peak memory | Splink | Peak memory |
| --- | --- | --- | --- | --- |
| small | 0.4 s | 79 MiB | 1.8 s | 549 MiB |
| medium | 3.3 s | 361 MiB | 40.3 s | 4.6 GB |
| large | 13.3 s | 1.6 GB | | |

## What this does not measure

- Splink runs with a tutorial configuration and gets better with tuning. fita runs with its starter rules and the Spanish pack, which is part of fita. This compares both as they come, not one algorithm against another.
- One machine and one run each; times vary by about 10 %.
- Zingg needs Spark and is not compared.

The full tables, with B-cubed and the share of entities rebuilt exactly, and the exact setup of each tool are in [RESULTS.md](https://github.com/Fita-data/fita-bench/blob/main/docs/RESULTS.md).

## Reproduce it

With Rust and a fita binary:

```sh
git clone https://github.com/Fita-data/fita-bench
cd fita-bench
cargo run --release -p fita-bench-run -- run --dataset small --fita "$(command -v fita)"
```

The datasets are generated from a fixed seed, so you get the same records. To score another tool, write its groups as a CSV with `source`, `source_id` and `cluster_id` and run the scorer; the fita-bench README explains how.
