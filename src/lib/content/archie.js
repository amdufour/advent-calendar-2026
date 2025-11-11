// src/lib/content/archie.js
import archiemlModule from 'archieml';
import { PAGE_DOCS } from './pages.js';
import { DEFAULT_LANG } from '$lib/config/i18n.js';
import generated from './generated-content.json';

const archieml =
  archiemlModule.default && typeof archiemlModule.default.load === 'function'
    ? archiemlModule.default
    : archiemlModule;

const IS_DEV = import.meta.env.DEV;
const HAS_GENERATED = generated && Object.keys(generated).length > 0;

/**
 * Fetch the published Google Doc HTML.
 * Expects PAGE_DOCS values to be full published URLs.
 */
async function fetchPublished(source) {
  if (!source) throw new Error('Missing Google Docs source URL.');

  let url = source;

  // Fallback compatibility: if not a full URL, assume it’s a doc ID.
  if (!/^https?:\/\//i.test(source)) {
    url = `https://docs.google.com/document/d/${source}/pub`;
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} (${res.status} ${res.statusText})`);
  }

  return res.text();
}

/**
 * Strip HTML → plain ArchieML text.
 */
function htmlToArchieText(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) html = bodyMatch[1];

  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');
  html = html.replace(/<(p|div|br|h[1-6]|li|tr)[^>]*>/gi, '\n');
  html = html.replace(/<[^>]+>/g, '');
  html = html.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

  return html;
}

/**
 * Main entry point: load page content by language.
 * - In dev: fetch live from Google Docs.
 * - In prod: read from generated JSON snapshot.
 */
export async function loadPageContent({ page, lang }) {
  // 1️⃣ Use prebuilt JSON in production
  if (!IS_DEV && HAS_GENERATED) {
    const langBucket = generated[lang] || generated[DEFAULT_LANG] || {};
    const data = langBucket[page];
    if (data) return { page, lang, data };

    throw new Error(`No prebuilt content for ${lang}/${page}`);
  }

  // 2️⃣ Live fetch during development
  const pageConfig = PAGE_DOCS[page];
  if (!pageConfig) throw new Error(`Unknown page: ${page}`);

  const source = pageConfig[lang] || pageConfig[DEFAULT_LANG];
  if (!source) {
    throw new Error(`No Google Doc URL configured for ${page}/${lang}`);
  }

  const html = await fetchPublished(source);
  const aml = htmlToArchieText(html);
  const data = archieml.load(aml);

  return { page, lang, data };
}
