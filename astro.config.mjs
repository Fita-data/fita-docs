// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';

// The site lives at https://fita-data.github.io/fita-docs/. With a custom
// domain, change `site` and `base` here.
export default defineConfig({
	site: 'https://fita-data.github.io',
	base: '/fita-docs',
	redirects: {
		'/': '/fita-docs/en/',
	},
	integrations: [
		starlight({
			title: 'fita',
			description: 'Explainable entity resolution and golden records for messy customer and supplier data.',
			logo: { light: './src/assets/logo.svg', dark: './src/assets/logo-dark.svg', replacesTitle: true },
			favicon: '/favicon.svg',
			customCss: ['./src/styles/fita.css'],
			head: [
				{
					// Code blocks and tables wider than the page scroll; give
					// those a tab stop so the keyboard can scroll them too.
					tag: 'script',
					attrs: { type: 'module' },
					content:
						"const focusable = () => { for (const el of document.querySelectorAll('.sl-markdown-content pre, .sl-markdown-content table')) { if (el.scrollWidth > el.clientWidth) el.tabIndex = 0; else el.removeAttribute('tabindex'); } }; focusable(); addEventListener('resize', focusable);",
				},
			],
			defaultLocale: 'en',
			locales: {
				en: { label: 'English', lang: 'en' },
				es: { label: 'Español', lang: 'es' },
			},
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/Fita-data/fita' },
			],
			editLink: { baseUrl: 'https://github.com/Fita-data/fita-docs/edit/main/' },
			plugins: [starlightLinksValidator({ errorOnLocalLinks: true, errorOnFallbackPages: false })],
			sidebar: [
				{
					label: 'Getting started',
					translations: { es: 'Primeros pasos' },
					items: [
						'getting-started/install',
						'getting-started/quickstart',
						'getting-started/your-data',
					],
				},
				{
					label: 'Concepts',
					translations: { es: 'Conceptos' },
					items: [
						'concepts/golden-record',
						'concepts/how-matching-works',
						'concepts/stable-ids',
						'concepts/explainability',
						'concepts/country-packs',
					],
				},
				{
					label: 'Guides',
					translations: { es: 'Guías' },
					items: [
						'guides/csv-and-excel',
						'guides/postgresql',
						'guides/writing-rules',
						'guides/survivorship',
						'guides/reviewing',
						'guides/dbt',
						'guides/ai-agents-mcp',
						'guides/ci',
						'guides/data-quality-report',
					],
				},
				{
					label: 'Reference',
					translations: { es: 'Referencia' },
					items: [
						{ label: 'Commands', translations: { es: 'Comandos' }, collapsed: true, items: [{ autogenerate: { directory: 'reference/cli' } }] },
						{ label: 'Configuration', translations: { es: 'Configuración' }, collapsed: true, items: [{ autogenerate: { directory: 'reference/config' } }] },
						'reference/rule-functions',
						'reference/warnings',
						'reference/errors',
						'reference/json-output',
					],
				},
				{
					label: 'Project',
					translations: { es: 'Proyecto' },
					items: ['benchmarks', 'comparison', 'roadmap', 'privacy'],
				},
			],
		}),
	],
});
