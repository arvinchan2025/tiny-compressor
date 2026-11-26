/**
 * validate-seo — lightweight SEO/GEO consistency checks.
 * Verifies the registry-driven indexing decisions are reflected across
 * sitemap pages, llms.txt, robots.txt, and generated brand assets.
 *
 * Run: npm run validate:seo
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const errors = [];
const checks = [];

function check(name, ok, detail) {
  checks.push({ name, ok, detail });
  if (!ok) errors.push(`${name}: ${detail || 'failed'}`);
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

// Origin must match the runtime site (NEXT_PUBLIC_SITE_URL or default),
// keeping llms/sitemap/robots checks consistent with generate-llms.js.
const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tinycompressor.com').replace(/\/+$/, '');

// 1. Brand assets must exist (referenced by OG/structured data).
check('og-image.jpg exists', exists('public/og-image.jpg'), 'missing public/og-image.jpg');
check('apple-touch-icon.png exists', exists('public/apple-touch-icon.png'), 'missing public/apple-touch-icon.png');

// 2. robots served by app/robots.ts (App Router /robots.txt) with sitemap + AI policies.
try {
  const robots = read('app/robots.ts');
  check('robots has Sitemap declaration', /\/sitemap\.xml/.test(robots), 'missing Sitemap directive');
  check('robots is SSOT-driven (cleanSiteUrl)', /cleanSiteUrl/.test(robots), 'robots does not use cleanSiteUrl');
  for (const bot of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) {
    check(`robots allows ${bot}`, new RegExp(bot).test(robots), `missing ${bot}`);
  }
  for (const bot of ['GPTBot', 'ClaudeBot']) {
    check(`robots disallows ${bot}`, new RegExp(bot).test(robots) && /disallow:\s*['`"]\//.test(robots), `missing disallow for ${bot}`);
  }
  check(
    'robots does not block indexable tool routes',
    !/disallow[^\n]*['"`]\/compressor/.test(robots),
    'robots disallows /compressor tool routes',
  );
  check(
    'robots does not block indexable converter routes',
    !/disallow[^\n]*['"`]\/converter/.test(robots),
    'robots disallows /converter tool routes',
  );
} catch (e) {
  check('app/robots.ts readable', false, e.message);
}

// 3. No fabricated aggregateRating remnants in SEO source.
const seoSources = [
  'components/seo',
  'lib/seo',
  'components/home/ModernHomePage.tsx',
];
let aggregateFound = false;
for (const rel of seoSources) {
  const abs = path.join(root, rel);
  if (!fs.existsSync(abs)) continue;
  const stat = fs.statSync(abs);
  const files = stat.isDirectory()
    ? fs.readdirSync(abs).map((f) => path.join(abs, f))
    : [abs];
  for (const p of files) {
    if (!/\.(ts|tsx)$/.test(p)) continue;
    if (/aggregateRating/.test(fs.readFileSync(p, 'utf8'))) aggregateFound = true;
  }
}
check('no aggregateRating in SEO source', !aggregateFound, 'aggregateRating found in SEO source (dead files not yet removed)');

// 4. llms.txt lists exactly the indexable tools (supports "single source of truth").
try {
  const llms = read('public/llms.txt');
  const { all, noindex } = extractIndexability();
  check('llms.txt uses consistent site origin', llms.includes(site), `wrong/absent origin (${site})`);
  for (const toolPath of all) {
    check(`llms.txt lists ${toolPath}`, llms.includes(`${site}${toolPath}`), `missing ${toolPath} in llms.txt`);
  }
  for (const toolPath of noindex) {
    check(`llms.txt does NOT list noindex ${toolPath}`, !llms.includes(`${site}${toolPath}`), `${toolPath} should not be listed`);
  }
} catch (e) {
  check('llms.txt readable', false, e.message);
}

function extractIndexability() {
  const paths = [];

  // image/document/video definitions declare `path: '/...'` literals with an
  // `indexable: true|false` flag.
  for (const f of ['image.ts', 'document.ts', 'video.ts']) {
    const src = read(`config/tools/definitions/${f}`);
    const blockRe = /path:\s*'([^']+)'[\s\S]*?indexable:\s*([^,\s]+)/g;
    let m;
    while ((m = blockRe.exec(src)) !== null) {
      paths.push({ path: m[1], indexable: m[2] === 'true' });
    }
  }

  // converter definitions derive indexability per source/target pair from the
  // ROUTE_VERIFIED_PAIRS literal array (safe jpg/png/webp triangle). The array
  // literal is parsed here so this stays in sync with the registry.
  const converterSrc = read('config/tools/definitions/converter.ts');
  const verified = new Set(
    (converterSrc.match(/ROUTE_VERIFIED_PAIRS\s*=\s*\[([\s\S]*?)\]/) || [])[1]
      ?.match(/'([^']+)'/g)
      ?.map((s) => s.replace(/'/g, '')) || [],
  );
  const slugRe = /slug:\s*'([^']+)'/g;
  let sm;
  while ((sm = slugRe.exec(converterSrc)) !== null) {
    const pairKey = sm[1].replace(/^convert-/, '');
    paths.push({
      path: `/converter/${sm[1]}`,
      indexable: verified.has(pairKey),
    });
  }

  const all = paths.filter((p) => p.indexable).map((p) => p.path);
  const noindex = paths.filter((p) => !p.indexable).map((p) => p.path);
  return { all, noindex };
}

// 5. Sitemap is registry-driven and contains no hardcoded noindex tool paths.
try {
  const sitemapSrc = read('app/sitemap.ts');
  check('sitemap.ts is registry-driven', sitemapSrc.includes('getSitemapPages'), 'sitemap does not use getSitemapPages');
  const { noindex } = extractIndexability();
  for (const toolPath of noindex) {
    check(
      `sitemap excludes noindex ${toolPath}`,
      !sitemapSrc.includes(`'${toolPath}'`),
      `${toolPath} appears hardcoded in sitemap`,
    );
  }
} catch (e) {
  check('sitemap check', false, e.message);
}

// 5a. Noindex static pages (/privacy, /terms) are excluded from the sitemap source
//     while remaining linkable (not blocked, just not indexed).
try {
  const registrySrc = read('config/tools/index.ts');
  for (const noindexPath of ['/privacy', '/terms']) {
    check(
      `registry STATIC_PAGES excludes noindex ${noindexPath}`,
      !new RegExp(`'${noindexPath}'`).test(registrySrc),
      `${noindexPath} still declared in config/tools/index.ts STATIC_PAGES`,
    );
  }
  const llms = read('public/llms.txt');
  for (const legalPath of ['/privacy', '/terms']) {
    check(`llms.txt links legal page ${legalPath}`, llms.includes(legalPath), `${legalPath} not linked in llms.txt`);
  }
} catch (e) {
  check('noindex static page exclusion', false, e.message);
}

// 6. Structured data (schema.org) coverage is present and not regressed.
try {
  const sd = read('lib/seo/structured-data.ts');
  for (const type of ['FAQPage', 'SoftwareApplication', 'Organization', 'WebSite', 'BreadcrumbList']) {
    check(`structured-data defines ${type}`, new RegExp(`'@type':\\s*'${type}'`).test(sd), `missing ${type} in structured-data.ts`);
  }
  check('structured-data is SSOT (cleanSiteUrl)', /cleanSiteUrl/.test(sd), 'structured-data does not use cleanSiteUrl');
  check('StructuredData renders JSON-LD', /application\/ld\+json/.test(read('components/seo/StructuredData.tsx')), 'StructuredData missing ld+json type');
  for (const src of ['components/home/HomeClient.tsx', 'components/layout/ModernPageLayout.tsx']) {
    check(`${src} emits FAQ structured data`, /faqStructuredData/.test(read(src)), `missing faqStructuredData in ${src}`);
  }
} catch (e) {
  check('structured-data coverage', false, e.message);
}

// 7. Translation JSON validity (BOM-free + parseable). The i18n loader imports
//    these files at build/SSR time; a BOM or invalid JSON breaks non-en locales.
try {
  const transDir = 'lib/i18n/translations';
  if (exists(transDir)) {
    const jsonFiles = [];
    (function walk(dir) {
      for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, f.name);
        if (f.isDirectory()) walk(p);
        else if (f.name.endsWith('.json')) jsonFiles.push(p);
      }
    })(path.join(root, transDir));

    let bomCount = 0;
    let invalidCount = 0;
    for (const p of jsonFiles) {
      const buf = fs.readFileSync(p);
      const hasBom = buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
      const content = hasBom ? buf.slice(3) : buf;
      if (hasBom) {
        bomCount += 1;
        errors.push(`UTF-8 BOM found in translation file: ${path.relative(root, p)}`);
      }
      try {
        JSON.parse(content.toString('utf8'));
      } catch (e) {
        invalidCount += 1;
        errors.push(`Invalid translation JSON: ${path.relative(root, p)} — ${e.message}`);
      }
    }
    check('all translation JSON files are valid & BOM-free', bomCount === 0 && invalidCount === 0, `${bomCount} BOM, ${invalidCount} invalid`);
    check('translation JSON count > 0', jsonFiles.length > 0, 'no translation JSON files found');
  } else {
    check('translation JSON count > 0', false, 'translations directory missing: lib/i18n/translations');
  }
} catch (e) {
  check('translation JSON validity', false, e.message);
}

console.log(`\nSEO validation: ${checks.filter((c) => c.ok).length}/${checks.length} passed\n`);
if (errors.length) {
  errors.forEach((e) => console.error(`  ✖ ${e}`));
  process.exit(1);
}
console.log('  All SEO checks passed.');
