// Checks every built page with axe (WCAG 2.2 A and AA, contrast included),
// in the light and in the dark theme. Build first:
//
//   npm run build && node scripts/check-a11y.mjs
//
// CHROMIUM_PATH runs another Chromium than the one Playwright installs.

import { createServer } from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(site, 'dist');
const base = '/fita-docs';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css',
	'.js': 'text/javascript',
	'.svg': 'image/svg+xml',
	'.woff2': 'font/woff2',
	'.json': 'application/json',
};

function pages(dir) {
	return readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) return name === 'pagefind' || name === '_astro' ? [] : pages(path);
		// The root index.html only redirects to /en/.
		return name === 'index.html' && dir !== dist ? [path] : [];
	});
}

// The site as GitHub Pages serves it, under its base path.
const server = createServer((request, response) => {
	const url = decodeURIComponent(new URL(request.url, 'http://x').pathname);
	let path = join(dist, url.startsWith(base) ? url.slice(base.length) : url);
	if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
	if (!existsSync(path)) {
		response.writeHead(404).end();
		return;
	}
	response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
	response.end(readFileSync(path));
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
// Starlight's search button shows "Search" and its shortcut, Ctrl K, and is
// named "Search": the shortcut is announced through aria-keyshortcuts, so the
// visible label is in the name. axe counts the shortcut as part of the label.
const KNOWN = [{ rule: 'label-content-name-mismatch', target: 'button[data-open-modal=""]' }];

function withoutKnown(violation) {
	const known = KNOWN.filter((entry) => entry.rule === violation.id).map((entry) => entry.target);
	return { ...violation, nodes: violation.nodes.filter((node) => !known.includes(node.target.join(' '))) };
}

let problems = 0;
let checked = 0;
try {
	for (const theme of ['light', 'dark']) {
		const context = await browser.newContext({ colorScheme: theme });
		await context.addInitScript((value) => localStorage.setItem('starlight-theme', value), theme);
		const page = await context.newPage();
		for (const file of pages(dist)) {
			const path = `${base}/${relative(dist, dirname(file))}/`.replace(/\/+/g, '/');
			await page.goto(origin + path);
			await page.addScriptTag({ content: axe });
			const result = await page.evaluate(() =>
				// eslint-disable-next-line no-undef
				axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }),
			);
			checked += 1;
			for (const violation of result.violations.map(withoutKnown).filter((found) => found.nodes.length > 0)) {
				problems += 1;
				console.log(`${theme}  ${path}  ${violation.id}: ${violation.help}`);
				for (const node of violation.nodes.slice(0, 3)) console.log(`    ${node.target.join(' ')}  ${node.failureSummary?.split('\n').slice(1, 2).join('').trim()}`);
			}
		}
		await context.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`Checked ${checked} page(s): ${problems} problem(s)`);
process.exit(problems > 0 ? 1 : 0);
