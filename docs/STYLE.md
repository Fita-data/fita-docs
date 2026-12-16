# Writing style

## Who reads this

Data engineers who install and configure fita, and data stewards who review records every day. Write for someone smart who has never seen an MDM before.

## Rules

- One page, one job. A guide answers one "how do I" question.
- Start with what the reader gets, then the steps.
- Short sentences. Active voice. Second person ("you").
- Write the product name in lower case, `fita`, as the command.
- Every command and config block must run as written. Mark shell blocks that CI should run with ```` ```sh run ````: the blocks of a page run in order, in one shell, in a folder with the files of `public/examples/`. Leave the mark off for commands that need a network, Docker or a database.
- Show output as it is, in a ```` ```text ```` block after the command. Cut long output with a `...` line, never edit it.
- Show real looking but invented data. Never real companies, people or tax ids.
- Use the same names as the product. Golden record, source record, domain, attribute, rule, review queue.
- Link the first mention of a concept to its page in `concepts/`. Links are absolute, from the root of the site: `/en/concepts/golden-record/`.
- No marketing language, no superlatives, no pricing.
- Say what fita does today. Planned features belong in the roadmap only.

## Translation

English is the source. A Spanish page keeps the same path under `es/` and the same headings in the same order. Code, config keys, commands and command output are never translated. Spanish uses `tú`.

## Generated pages

Pages under `reference/` are written by `scripts/gen-reference.mjs`. Edit their source instead: the doc comments and `docs/reference/` in the fita repository. The only exception is the block between `<!-- examples -->` and `<!-- /examples -->` of the configuration pages, which is written by hand and kept.
