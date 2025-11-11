// scripts/fetch-content.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import archiemlModule from 'archieml';
import { PAGE_DOCS } from '../src/lib/content/pages.js';
import { LANGUAGES, DEFAULT_LANG } from '../src/lib/config/i18n.js';

const archieml =
  archiemlModule.default && typeof archiemlModule.default.load === 'function'
    ? archiemlModule.default
    : archiemlModule;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_PATH = path.join(
  __dirname,
  '../src/lib/content/generated-content.json'
);

/**
 * Fetch the published Google Doc.
 *
 * Expected: PAGE_DOCS values are full published URLs, e.g.
 *   https://docs.google.com/document/d/e/2PACX-.../pub
 *
 * For safety, if a value is NOT a URL, we treat it as an ID/segment and build:
 *   https://docs.google.com/document/d/${source}/pub
 */
async function fetchPublished(source) {
  let url = source;

  if (!source) {
    throw new Error('Missing Google Docs source URL in PAGE_DOCS');
  }

  if (!/^https?:\/\//i.test(source)) {
    // Fallback compatibility: allow bare IDs or "e/..." segments.
    url = `https://docs.google.com/document/d/${source}/pub`;
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} (${res.status} ${res.statusText})`);
  }

  return res.text();
}

/**
 * Minimal HTML → ArchieML text conversion.
 * Strips out scripts/styles/tags and normalizes line breaks.
 */
function htmlToArchieText(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) html = bodyMatch[1];

  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');

  html = html.replace(/<(p|div|br|h[1-6]|li|tr)[^>]*>/gi, '\n');

  html = html.replace(/<[^>]+>/g, '');

  html = html
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return html;
}

async function buildContent() {
  const output = {};

  // Initialize language buckets
  for (const lang of LANGUAGES) {
    output[lang] = {};
  }

  for (const [page, perLang] of Object.entries(PAGE_DOCS)) {
    // 1) Try to fetch per-language sources
    for (const [lang, source] of Object.entries(perLang)) {
      if (!source) continue;

      const html = await fetchPublished(source);
      const aml = htmlToArchieText(html);
      const data = archieml.load(aml);

      if (!output[lang]) output[lang] = {};
      output[lang][page] = data;

      console.log(`✓ Fetched ${lang}/${page}`);
    }

    // 2) Fill gaps via DEFAULT_LANG fallback
    for (const lang of LANGUAGES) {
      if (output[lang]?.[page]) continue;

      const fallbackSource = perLang[DEFAULT_LANG];
      if (!fallbackSource) continue;

      const html = await fetchPublished(fallbackSource);
      const aml = htmlToArchieText(html);
      const data = archieml.load(aml);

      if (!output[lang]) output[lang] = {};
      output[lang][page] = data;

      console.log(`✓ Fallback ${lang}/${page} from ${DEFAULT_LANG}`);
    }
  }

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf8');

  console.log(`📦 Wrote ${OUTPUT_PATH}`);
}

buildContent().catch((err) => {
  console.error('❌ Failed to build content');
  console.error(err);
  process.exit(1);
});
