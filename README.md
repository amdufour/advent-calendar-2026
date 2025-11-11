# Voilà App Skeleton

### 🧱 Svelte 5 + ArchieML + Google Docs Content System

This project is a lightweight **SvelteKit 5** template for content-driven or editorial websites.  
Writers create and edit content in **Google Docs**, and developers load it live in the app using **ArchieML** syntax.

---

## 🚀 Quick Start

### 1️⃣ Install dependencies

```bash
npm install
```

### 2️⃣ Run the dev server

```bash
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

- In single-language mode, `/` loads your home page.
- In multi-language mode, `/` redirects to `/<defaultLang>` (e.g. `/en`).
- **During development**, content is fetched live from Google Docs — any change in a published doc appears immediately after refresh.

---

## 🧩 Project Structure

```txt
src/
  lib/
    config/
      i18n.js          # language setup
    content/
      pages.js         # Google Doc mapping per page/lang
      archie.js        # fetch + parse logic (ArchieML)
      generated-content.json # built automatically for production
  routes/
    +layout.svelte     # layout with language switcher & meta tags
    +page.server.js    # handles "/" route & redirects
    [lang]/            # language-based pages
      +page.server.js  # loads home for given lang
      +page.svelte     # renders home content
scripts/
  fetch-content.mjs     # downloads docs & generates JSON snapshot
```

---

## 🌍 Configure Languages

Edit **`src/lib/config/i18n.js`**:

```js
export const LANGUAGES = ['en', 'fr']; // or ['en'] for single-language
export const DEFAULT_LANG = 'en';
```

If only one language is listed, the app runs in single-language mode and loads content directly from `/`.

---

## 📝 Connect Google Docs

### Step 1 — Publish your Google Doc

1. Open your document in Google Docs.
2. Go to **File → Share → Publish to web**.
3. Copy the **published link** — it looks like:

   ```
   https://docs.google.com/document/d/e/2PACX-1vSlJteDip7jPyq2WHfLcTuJp1jOdLHvbkS87Hp91gm5C3pUDXZy6E5zUuJabTh80UrMfaQKRy3AthUR/pub
   ```

4. This URL is public (read-only). You’ll use it in the next step.

---

### Step 2 — Add the doc to `pages.js`

In **`src/lib/content/pages.js`**, map each route and language to a Google Doc URL:

```js
export const PAGE_DOCS = {
	home: {
		en: 'https://docs.google.com/document/d/e/2PACX-1vSlJteDip7jPyq2WHfLcTuJp1jOdLHvbkS87Hp91gm5C3pUDXZy6E5zUuJabTh80UrMfaQKRy3AthUR/pub',
		fr: 'https://docs.google.com/document/d/e/2PACX-1aBcDeFgHiJkLmNoPqRsTuVwXyZ/pub'
	},
	about: {
		en: 'https://docs.google.com/document/d/e/2PACX-1zXyZ123.../pub',
		fr: 'https://docs.google.com/document/d/e/2PACX-1AbCdEfG.../pub'
	}
};
```

- Keys like `home`, `about` correspond to routes `/en`, `/en/about`.
- Nested keys (`en`, `fr`) match your configured languages.

---

### Step 3 — Write ArchieML inside the doc

Your doc should use simple ArchieML key/value pairs:

```
title: This is Voilà’s new app skeleton!
subtitle: It will evolve with future projects.
body: >
  ArchieML lets editors manage text inside Docs.
  Developers can render it as structured data.
```

That’s it! When published, this becomes:

```json
{
	"title": "This is Voilà’s new app skeleton!",
	"subtitle": "It will evolve with future projects.",
	"body": "ArchieML lets editors manage text inside Docs. Developers can render it as structured data."
}
```

---

### Step 4 — Set site url

Set `SITE_URL` in your build environment (e.g. `https://my-site.com`) so
`sitemap.xml` and `robots.txt` contain correct absolute URLs.
If not set, the template defaults to `https://chezvoila.com/`.

- Dynamic `<title>` and `<meta name="description">` based on loaded content
- Open Graph tags (`og:title`, `og:description`, `og:url`)
- `hreflang` alternate links in multi-language mode
- Correct `<html lang="...">` updated on navigation

---

### Step 5 — Set Meta tags information

Set the meta tags information in your Google Docs. Those are used in `routes/+layout.svelte`. Ensure they are all set properly.

---

## 🖼️ Image Usage & Performance

To keep pages fast and SEO-friendly, this template enforces **lazy loading** on all images.

### ✅ Use the `<Image>` component

Instead of writing raw `<img>` tags, use the shared `<Image>` component:

```svelte
<script>
	import Image from '$lib/components/Image.svelte';
</script>

<Image src="/images/example.jpg" alt="A descriptive alt text" width="800" height="600" />
```

By default:

- `loading="lazy"`
- `decoding="async"`
- Accepts all regular `<img>` props
- You can override `loading="eager"` only for critical, above-the-fold images.

### 🚫 Raw `<img>` is disallowed

Direct use of `<img>` tags will trigger an ESLint error:

```bash
Use <Image> from $lib/components/Image.svelte instead of <img> to enforce lazy loading.
```

This ensures all images automatically:

- Are lazy-loaded for performance
- Have proper `alt` text (validated by ESLint’s a11y rules)
- Stay consistent across all projects derived from this template

### 🧠 Why this matters

Lazy loading improves:

- **Performance** (faster page loads)
- **Core Web Vitals** (LCP, FID)
- **SEO ranking** (Google’s crawler respects lazy loading)
- **Accessibility** (with enforced alt attributes)

---

## 🧰 ESLint, Prettier & On-Save Rules

- ESLint is configured via `eslint.config.mjs`:
  - `eslint-plugin-svelte` recommended + a11y rules
  - Custom rule to forbid `<img>` in `.svelte`
- Prettier is used with `prettier-plugin-svelte`.
- `.vscode/settings.json` is set up so that:
  - Prettier formats on save
  - ESLint fixes run on save (`source.fixAll.eslint`)
  - Violations (like raw `<img>`) show immediately.

Run manually:

```bash
npm run lint
npm run format
```

---

## ⚡ Asset Compression (Brotli & Gzip)

This template uses `vite-plugin-compression` to pre-compress build assets.

When you run:

```bash
npm run build
```

Vite will:

- Generate `.br` (Brotli) and `.gz` (Gzip) versions of your JS/CSS/HTML bundles.
- Most CDNs and modern hosts automatically serve these compressed assets.

**Benefits:**

- Faster loads
- Better Core Web Vitals
- SEO-friendly performance out of the box

(If your platform doesn’t auto-detect compressed assets, document how to enable it in your deployment.)

---

## ⚙️ How It Works

### 🧪 During Development

- `npm run dev` runs a live mode that **fetches text directly from Google Docs** on each load.
- Any published change in Google Docs is reflected instantly in your app.
- No need to rebuild or redeploy.

### 🏗️ During Production Build

- Running `npm run build` first executes `npm run build:content`, which:
  1. Fetches all Google Docs listed in `pages.js`.
  2. Converts them to ArchieML JSON.
  3. Saves a snapshot as `src/lib/content/generated-content.json`.

- The production build then uses that **static JSON file** instead of fetching live data.
- This ensures content stays stable, loads instantly, and doesn’t depend on external URLs at runtime.

---

## 🧰 Example: `+page.svelte`

```svelte
<script>
	const { data } = $props();
</script>

<article class="mx-auto max-w-3xl space-y-4">
	{#if data?.data}
		<h1 class="text-3xl font-semibold">{data.data.title}</h1>
		<p class="text-slate-500">{data.data.subtitle}</p>
	{/if}
</article>
```

---

## 🧱 Example Routes

| URL         | Content source       |
| ----------- | -------------------- |
| `/`         | Redirects to `/en`   |
| `/en`       | Loads `home.en` doc  |
| `/fr`       | Loads `home.fr` doc  |
| `/en/about` | Loads `about.en` doc |
| `/fr/about` | Loads `about.fr` doc |

No `/en/home` route is used — `/en` **is** the home page.

---

## 🏗️ Build & Deploy

Build the project:

```bash
npm run build
npm run preview
```

This will:

1. Fetch and snapshot all Google Docs into `generated-content.json`.
2. Build the app using that static content for stability.
3. Serve or deploy a version that doesn’t depend on live Google Docs.

Deploy using your preferred SvelteKit adapter (e.g. Netlify, Vercel, Cloudflare).

---

## 🧑‍💻 Extending the Template

- Add new pages by creating docs and updating `pages.js`.
- Add more languages to `LANGUAGES` in `i18n.js`.
- Include rich text: you can mix ArchieML sections and free prose.
- Add caching or prerendering for even faster builds.
- Integrate data visualizations or story graphics in page components.

---

## 🩵 Credits

- Built with [Svelte 5](https://svelte.dev)
- Content system powered by [ArchieML](https://archieml.org)
- Template scaffold by [Voilà:](https://chezvoila.com/)

---

**Enjoy!**  
Edit content in Google Docs → Publish → Refresh in dev → Build for a stable version → Voilà ✨
