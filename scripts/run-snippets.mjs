// Runs the shell blocks of the pages marked to run, as a reader would type
// them, with the fita binary in FITA (or `fita` on PATH):
//
//   FITA=../fita/target/release/fita node scripts/run-snippets.mjs
//
// A block runs when its opening fence is ```sh run. The blocks of one page
// run in order in one shell, in a new folder that holds the files of
// public/examples/, so a page can download nothing and still use them.
// Pass page paths to run only those.

import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(site, 'src/content/docs');
const examples = join(site, 'public/examples');

function pages(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return pages(path);
		return /\.mdx?$/.test(name) ? [path] : [];
	});
}

function blocks(markdown) {
	const found = [];
	const fence = /^```sh run[^\n]*\n([\s\S]*?)^```$/gm;
	for (const match of markdown.matchAll(fence)) found.push(match[1]);
	return found;
}

/** A folder whose only entry is a link to the fita binary, to put first on PATH. */
function binFolder(work) {
	const bin = join(work, '.bin');
	mkdirSync(bin);
	const fita = process.env.FITA;
	if (fita) symlinkSync(resolve(fita), join(bin, 'fita'));
	return bin;
}

const chosen = process.argv.slice(2).map((path) => resolve(path));
const targets = chosen.length > 0 ? chosen : pages(docs).sort();
let failed = 0;
let ran = 0;

for (const page of targets) {
	const code = blocks(readFileSync(page, 'utf8'));
	if (code.length === 0) continue;
	const work = mkdtempSync(join(tmpdir(), 'fita-snippets-'));
	try {
		cpSync(examples, work, { recursive: true });
		const bin = binFolder(work);
		const script = ['set -euo pipefail', ...code].join('\n');
		const result = spawnSync('bash', ['-c', script], {
			cwd: work,
			stdio: ['ignore', 'pipe', 'pipe'],
			encoding: 'utf8',
			env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, NO_COLOR: '1', LC_ALL: 'C' },
		});
		ran += code.length;
		const name = relative(site, page);
		if (result.status === 0) {
			console.log(`ok    ${name} (${code.length} block(s))`);
		} else {
			failed += 1;
			console.log(`FAIL  ${name}\n${result.stdout}${result.stderr}`);
		}
	} finally {
		rmSync(work, { recursive: true, force: true });
	}
}

console.log(`Ran ${ran} block(s), ${failed} page(s) failed`);
process.exit(failed > 0 ? 1 : 0);
