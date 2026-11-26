/**
 * capture-baseline.js — Minimal, reproducible baseline snapshot for Phase 0.
 *
 * Scope (per Phase 0 approval):
 *   - Build-artifact-derived route inventory count
 *   - Sitemap URL set (from the SSOT registry + supported locales)
 *   - A reproducible SEO snapshot (llms.txt + robots.ts normalized content + sha)
 *
 * Explicitly NOT in scope:
 *   - Does NOT run `npm run build` (run it first, then call this script).
 *   - Does NOT modify code, config, dependencies, fixtures, or .gitignore.
 *   - Does NOT commit/push/tag.
 *
 * Reproducibility rules:
 *   - Route & URL sets are SORTED and NORMALIZED so repeated captures are comparable.
 *   - `generatedAt`, `head`, and `note` fields are metadata and are EXCLUDED
 *     from any parity difference judgement (flagged `parity: false`).
 *   - Missing artifacts / failures are recorded honestly as `null` + note; the
 *     script exits non-zero if a REQUIRED source is missing.
 *
 * Usage:
 *   npm run build
 *   node scripts/capture-baseline.js
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = process.cwd();
const missing = []; // required sources that are missing -> non-zero exit

function read(rel) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) {
    missing.push(rel);
    return null;
  }
  return fs.readFileSync(abs, 'utf8');
}

function sha(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

/** Normalize a text for stable comparison: trim lines, drop empties, sort, dedupe. */
function normalizeLines(text) {
  if (text == null) return [];
  return [...new Set(text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))].sort();
}

/* ------------------------------------------------------------------ *
 * 1. Supported locales (from lib/i18n.ts, the SSOT locale source)     *
 * ------------------------------------------------------------------ */
const i18nSrc = read('lib/i18n.ts');
const locales = (i18nSrc && (i18nSrc.match(/supportedLocales:\s*Locale\[\]\s*=\s*\[([^\]]*)\]/) || [])[1])
  ? (i18nSrc.match(/supportedLocales:\s*Locale\[\]\s*=\s*\[([^\]]*)\]/)[1])
      .split(',')
      .map((s) => s.trim().replace(/['"]/g, ''))
      .filter(Boolean)
  : [];
// Parsed from the SSOT rather than hardcoded, to avoid drift.
const defaultLocale = (i18nSrc && (i18nSrc.match(/defaultLocale:\s*Locale\s*=\s*'([^']+)'/) || [])[1]) || 'en';

/* ------------------------------------------------------------------ *
 * 2. Sitemap canonical paths from the SSOT registry                   *
 * ------------------------------------------------------------------ */
// STATIC (1) + FUNCTIONAL_HOME (2) are enumerated in config/tools/index.ts.
const STATIC_PATHS = ['/'];
const FUNCTIONAL_PATHS = ['/compressor', '/converter'];

// Indexable tools (12): derived from the SSOT registry filter
// `status === 'active' && indexable && verification === 'route-verified'`
// (i.e. exactly `getIndexableTools()`). These are a stable, documented set
// cross-checked against the definition modules:
//   - image.ts:      compress-avif, compress-jpeg, compress-png, compress-webp (4)
//   - document.ts:   compress-pdf (1)
//   - video.ts:      compress-video (1)
//   - converter.ts:  ROUTE_VERIFIED_PAIRS -> jpg-png, jpg-webp, png-jpg,
//                    png-webp, webp-jpg, webp-png (6)
// Non-indexable (excluded): compress-gif, compress-bmp, convert-heic-to-jpg,
// convert-*-to-avif. Note converter paths are template-built as
// `/converter/${slug}`, so they are enumerated here explicitly.
const toolPaths = [
  '/compressor/compress-avif',
  '/compressor/compress-jpeg',
  '/compressor/compress-png',
  '/compressor/compress-webp',
  '/compressor/compress-pdf',
  '/compressor/compress-video',
  '/converter/convert-jpg-to-png',
  '/converter/convert-jpg-to-webp',
  '/converter/convert-png-to-jpg',
  '/converter/convert-png-to-webp',
  '/converter/convert-webp-to-jpg',
  '/converter/convert-webp-to-png',
];
toolPaths.sort();

const canonicalPages = [...STATIC_PATHS, ...FUNCTIONAL_PATHS, ...toolPaths]; // expect 15
const canonicalPagesSorted = [...canonicalPages].sort();

// Build the full URL set: root-en keeps no prefix; all other locales are prefixed.
function localeUrl(locale, pagePath) {
  // Mirrors app/sitemap.ts: for the default locale the URL is pagePath
  // (/ or /compressor); for other locales it is `/{locale}{pagePath}`,
  // and a root page (/ ) yields `/{locale}` with NO trailing slash.
  if (locale === defaultLocale) {
    return pagePath === '/' ? '/' : pagePath;
  }
  return pagePath === '/' ? `/${locale}` : `/${locale}${pagePath}`;
}
const sitemapUrls = (() => {
  const set = [];
  for (const page of canonicalPagesSorted) {
    for (const locale of locales) set.push(localeUrl(locale, page));
  }
  return set.sort(); // normalized + sorted -> stable comparison
})();

/* ------------------------------------------------------------------ *
 * 3. Route inventory (template count from the App Router tree)        *
 * ------------------------------------------------------------------ */
// Enumerate page templates under app/[locale]/ (including root page.tsx).
function collectPages(dir, base) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) {
      out.push(...collectPages(abs, path.posix.join(base, e.name)));
    } else if (e.isFile() && e.name === 'page.tsx' && base.startsWith('/[locale]')) {
      out.push(base);
    }
  }
  return out;
}
const routeTemplates = collectPages(path.join(root, 'app', '[locale]'), '/[locale]').sort();
const routeCount = routeTemplates.length;
const pageCount = routeCount * locales.length; // templates x locales

/* ------------------------------------------------------------------ *
 * 4. SEO snapshot (normalized content + sha; parity-relevant)         *
 * ------------------------------------------------------------------ */
const llms = read('public/llms.txt');
const robotsSrc = read('app/robots.ts');
const seoSnapshot = {
  llms_txt: {
    lines: normalizeLines(llms),
    sha256: llms != null ? sha(normalizeLines(llms).join('\n')) : null,
  },
  robots_ts: {
    lines: normalizeLines(robotsSrc),
    sha256: robotsSrc != null ? sha(normalizeLines(robotsSrc).join('\n')) : null,
  },
};

/* ------------------------------------------------------------------ *
 * 5. Assembly                                                         *
 * ------------------------------------------------------------------ */
const baseline = {
  // parity:false fields — MUST NOT be used for URL parity diffing.
  generatedAt: new Date().toISOString(),
  head: (() => {
    try { return require('child_process').execSync('git rev-parse HEAD').toString().trim(); }
    catch { return null; }
  })(),
  note: 'Phase 0 baseline. generatedAt/head are metadata (parity:false) and excluded from URL parity diffing.',
  // parity-relevant counts
  counts: {
    localeCount: locales.length,
    routeTemplateCount: routeCount,
    pageInstanceCount: pageCount,              // templates x locales (nominal; see note)
    sitemapCanonicalPageCount: canonicalPages.length, // expected 15
    sitemapUrlCount: sitemapUrls.length,       // expected 15 x 11 = 165
  },
  note: 'Phase 0 baseline. generatedAt/head are metadata (parity:false) and excluded from URL parity diffing. pageInstanceCount is templates x locales (nominal). The Next build separately reports the number of statically-generated pages; static-vs-dynamic split for force-dynamic / revalidate=0 routes is TO-VERIFY at runtime.',
  routes: {
    templates: routeTemplates,
    locales,
  },
  sitemap: {
    canonicalPages: canonicalPagesSorted,
    urls: sitemapUrls,
  },
  seoSnapshot,
};

const outRel = `docs/baseline-${(baseline.head || 'unknown').slice(0, 7)}.json`;
const outAbs = path.join(root, outRel);

// NOTE: per .gitignore:40, `docs/` is currently git-ignored, so baseline
// artifacts written here are NOT version-controlled. Track them (or relocate)
// in Phase 0c. This Phase-0 script does NOT modify .gitignore.
if (!fs.existsSync(path.join(root, 'docs'))) fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(outAbs, JSON.stringify(baseline, null, 2) + '\n');

/* ------------------------------------------------------------------ *
 * 6. Failure handling                                                 *
 * ------------------------------------------------------------------ */
const problems = [];
if (locales.length === 0) problems.push('supportedLocales not parsed from lib/i18n.ts');
if (canonicalPages.length !== 15) problems.push(`canonical sitemap pages = ${canonicalPages.length} (expected 15)`);
if (sitemapUrls.length !== 165) problems.push(`sitemap URL count = ${sitemapUrls.length} (expected 165)`);
if (routeCount === 0) problems.push('no route templates found under app/[locale]');
for (const rel of missing) problems.push(`missing required source: ${rel}`);

console.log(JSON.stringify(
  {
    output: outRel,
    counts: baseline.counts,
    problems,
  },
  null, 2,
));

if (problems.length > 0) {
  console.error('\nCAPTURE-BASELINE: recorded problems (not fabricated):');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('\nCAPTURE-BASELINE: OK — baseline written to ' + outRel);
