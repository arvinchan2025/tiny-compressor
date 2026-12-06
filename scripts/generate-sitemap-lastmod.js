/**
 * generate-sitemap-lastmod.js — build lib/seo/sitemap-lastmod.json from the
 * last Git commit that touched each page's content sources.
 *
 * Why a manifest: app/sitemap.ts is generated at build time and must not use
 * one `new Date()` for every URL. Git commit dates are stable across builds;
 * the manifest is committed so the sitemap also works when a deployment
 * environment has no Git history. A dirty working tree uses today's date, so
 * regenerating before a commit still reflects the pending content change.
 *
 * Run: npm run generate:sitemap-lastmod
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = process.cwd();
const output = path.join(root, 'lib/seo/sitemap-lastmod.json');
const LOCALES = ['en', 'pt', 'de'];
const STATIC_PATHS = ['/', '/tools', '/compressor', '/converter'];

const HOME_CONTENT = {
  en: 'components/home/homeV2Content.ts',
  pt: 'components/home/homeContent.pt.ts',
  de: 'components/home/homeContent.de.ts',
};

const TOOL_SOURCE_OVERRIDES = {
  '/compressor/compress-jpeg': [
    'components/tool-page/jpegPageContent.ts',
    'components/tool-page/JpegTargetSizeSection.tsx',
    'components/tool-page/jpegTargetSizeContent.ts',
  ],
  '/compressor/compress-webp': ['components/tool-page/webpPageContent.ts'],
  '/compressor/remove-pdf-metadata': [
    'components/tool-page/PdfMetadataScenarios.tsx',
  ],
  '/converter/convert-jpg-to-png': [
    'components/tool-page/jpgToPngPageContent.ts',
  ],
  '/converter/convert-webp-to-jpg': [
    'components/tool-page/WebpToJpgDepth.tsx',
  ],
};

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function indexableToolPaths() {
  const paths = [];

  for (const file of ['image.ts', 'document.ts', 'video.ts']) {
    const src = read(`config/tools/definitions/${file}`);
    const re = /path:\s*'([^']+)'[\s\S]*?indexable:\s*([^,\s]+)/g;
    let match;
    while ((match = re.exec(src)) !== null) {
      if (match[2] === 'true') paths.push(match[1]);
    }
  }

  const converter = read('config/tools/definitions/converter.ts');
  const verified = new Set(
    (converter.match(/ROUTE_VERIFIED_PAIRS\s*=\s*\[([\s\S]*?)\]/) || [])[1]
      ?.match(/'([^']+)'/g)
      ?.map((value) => value.replace(/'/g, '')) || []
  );

  for (const match of converter.matchAll(/slug:\s*'([^']+)'/g)) {
    const pairKey = match[1].replace(/^convert-/, '');
    if (verified.has(pairKey)) paths.push(`/converter/${match[1]}`);
  }

  return paths;
}

function translationModule(toolPath) {
  const slug = toolPath.split('/').filter(Boolean).pop() || '';
  if (toolPath.startsWith('/converter/')) return `converters/${slug}`;
  if (toolPath === '/compressor/resize') return 'resize';
  if (toolPath.startsWith('/compressor/compress-')) {
    return `compressors/${slug.replace(/^compress-/, '')}`;
  }
  if (toolPath === '/compressor/remove-pdf-metadata') {
    return 'compressors/remove-pdf-metadata';
  }
  throw new Error(`No translation module mapping for ${toolPath}`);
}

function pageFile(pathname) {
  return `app/[locale]${pathname === '/' ? '' : pathname}/page.tsx`;
}

function filesFor(pathname, locale) {
  const navigation = `lib/i18n/translations/${locale}/common/navigation.json`;

  if (pathname === '/') {
    return [
      pageFile(pathname),
      'components/home/HomeClient.tsx',
      'components/home/ModernHomePage.tsx',
      HOME_CONTENT[locale],
    ];
  }

  if (pathname === '/tools') {
    return [
      pageFile(pathname),
      'lib/navigation/tool-menu.ts',
      navigation,
    ];
  }

  if (pathname === '/compressor') {
    return [
      pageFile(pathname),
      'components/compressor/ModernCompressorNavigation.tsx',
    ];
  }

  if (pathname === '/converter') {
    return [
      pageFile(pathname),
      'components/converter/ModernConverterNavigation.tsx',
    ];
  }

  const depthContent =
    locale === 'en'
      ? 'components/tool-page/toolPageContent.ts'
      : `components/tool-page/toolPageContent.${locale}.ts`;
  const howToContent =
    locale === 'en'
      ? 'components/sections/howToContent.ts'
      : `components/sections/howToContent.${locale}.ts`;

  return [
    pageFile(pathname),
    `lib/i18n/translations/${locale}/${translationModule(pathname)}.json`,
    depthContent,
    howToContent,
    ...(TOOL_SOURCE_OVERRIDES[pathname] || []),
  ];
}

function previousManifest() {
  try {
    return JSON.parse(fs.readFileSync(output, 'utf8'));
  } catch {
    return {};
  }
}

function readGitDates(allFiles) {
  const log = execFileSync(
    'git',
    ['log', '--format=__COMMIT__%cI', '--name-only', '--', ...allFiles],
    { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  );

  const dates = new Map();
  let currentDate = null;

  for (const line of log.split(/\r?\n/)) {
    if (line.startsWith('__COMMIT__')) {
      const raw = line.slice('__COMMIT__'.length).trim();
      currentDate = new Date(raw).toISOString();
      continue;
    }
    const file = line.trim();
    if (file && currentDate && !dates.has(file)) {
      dates.set(file, currentDate);
    }
  }

  const status = execFileSync(
    'git',
    ['status', '--porcelain', '--', ...allFiles],
    { cwd: root, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
  );

  const dirty = new Set();
  for (const line of status.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const entry = line.slice(3).trim();
    const renamed = entry.includes(' -> ') ? entry.split(' -> ').pop() : entry;
    dirty.add(renamed.replace(/^"|"$/g, ''));
  }

  return { dates, dirty };
}

function main() {
  const pagePaths = [...STATIC_PATHS, ...indexableToolPaths()];
  const entries = [];

  for (const locale of LOCALES) {
    for (const pathname of pagePaths) {
      entries.push({
        key: `${locale}:${pathname}`,
        files: filesFor(pathname, locale),
      });
    }
  }

  const allFiles = [...new Set(entries.flatMap((entry) => entry.files))];
  let git;
  try {
    git = readGitDates(allFiles);
  } catch (error) {
    const previous = previousManifest();
    if (Object.keys(previous).length > 0) {
      console.warn(
        `Git history unavailable (${error.message}); keeping ${path.relative(root, output)}`
      );
      return;
    }
    console.error(`Git history unavailable and no manifest exists: ${error.message}`);
    process.exit(1);
  }

  const previous = previousManifest();
  const now = new Date().toISOString();
  const manifest = {};

  for (const { key, files } of entries) {
    const dates = files
      .map((file) =>
        git.dirty.has(file) ? now : git.dates.get(file)
      )
      .filter(Boolean)
      .sort();

    manifest[key] = dates[dates.length - 1] || previous[key] || now;
  }

  const sorted = {};
  for (const key of Object.keys(manifest).sort()) sorted[key] = manifest[key];

  fs.writeFileSync(output, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
  const uniqueDates = [...new Set(Object.values(sorted))].sort();
  console.log(
    `Wrote ${path.relative(root, output)}: ${Object.keys(sorted).length} URLs, lastmod ${uniqueDates[0]}..${uniqueDates[uniqueDates.length - 1]}`
  );
}

main();
