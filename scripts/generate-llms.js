/**
 * generate-llms.js — regenerate public/llms.txt from the tool registry
 * (single source of truth). Tool lists are derived from config/tools/
 * definitions/*.ts indexable:true flags; the surrounding prose is a curated
 * template kept in this script.
 *
 * Run: npm run generate:llms
 */
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://tinycompressor.com').replace(/\/+$/, '');
const out = path.join(root, 'public', 'llms.txt');

function indexablePaths(file) {
  const src = fs.readFileSync(path.join(root, 'config/tools/definitions', file), 'utf8');
  const re = /path:\s*'([^']+)'[\s\S]*?indexable:\s*([^,\s]+)/g;
  const out = [];
  let m;
  while ((m = re.exec(src)) !== null) {
    if (m[2] === 'true') out.push(m[1]);
  }
  return out;
}

// Converter indexability mirrors the registry's per-pair ROUTE_VERIFIED_PAIRS
// literal (safe jpg/png/webp triangle). Parsed here to stay in sync.
function indexableConverterPaths() {
  const src = fs.readFileSync(path.join(root, 'config/tools/definitions', 'converter.ts'), 'utf8');
  const verified = new Set(
    (src.match(/ROUTE_VERIFIED_PAIRS\s*=\s*\[([\s\S]*?)\]/) || [])[1]
      ?.match(/'([^']+)'/g)
      ?.map((s) => s.replace(/'/g, '')) || [],
  );
  const out = [];
  for (const m of src.matchAll(/slug:\s*'([^']+)'/g)) {
    const pairKey = m[1].replace(/^convert-/, '');
    if (verified.has(pairKey)) out.push(`/converter/${m[1]}`);
  }
  return out;
}

const NAME_MAP = {
  avif: 'AVIF',
  jpeg: 'JPEG',
  png: 'PNG',
  webp: 'WebP',
  pdf: 'PDF',
  video: 'Video',
};

function displayName(toolPath) {
  const seg = toolPath.split('/').filter(Boolean).pop() || toolPath;
  const word = seg.replace(/^compress-/, '');
  return NAME_MAP[word] || word;
}

const imageTools = indexablePaths('image.ts');
const docVideoTools = [...indexablePaths('document.ts'), ...indexablePaths('video.ts')];
const converterTools = indexableConverterPaths();

function toolList(items) {
  return items.map((p) => `- [${displayName(p)} compressor](${site}${p})`).join('\n');
}

function converterList(items) {
  return items.map((p) => `- [${converterDisplayName(p)} converter](${site}${p})`).join('\n');
}

function converterDisplayName(path) {
  const pair = path.split('/').filter(Boolean).pop().replace(/^convert-/, '');
  const [a, b] = pair.split('-to-');
  return `${(a || '').toUpperCase()} to ${(b || '').toUpperCase()}`;
}

const content = `# TinyCompressor

> TinyCompressor currently provides browser-based image, PDF, and video processing tools. Several image format conversion routes (jpg/png/webp pairs) are verified and listed below. AVIF-target converter routes are not listed as working tools until browser-level output verification confirms the encoded MIME type, because AVIF encoding depends on the browser. HEIC decoding is not currently supported.

TinyCompressor's public website is ${site}. English pages use the root URL without an \`/en\` prefix. Other supported languages use locale prefixes.

## Main pages

- [Home](${site}/)
- [Image and file compressors](${site}/compressor)
- [Privacy policy](${site}/privacy)
- [Terms of service](${site}/terms)
- [XML sitemap](${site}/sitemap.xml): discoverable public URLs and language alternates.

## Image compression tools

${toolList(imageTools)}

## Document and video tools

${toolList(docVideoTools)}

## Format conversion tools

${converterList(converterTools) || '- (none listed yet)'}

## Product and content guidance

- Use each tool page as the authoritative source for its current supported inputs, options, limitations, and instructions. Do not infer support for additional formats from the tool's name.
- The BMP and GIF compressor routes are not listed as indexable tools because their current processing implementations need review. The GIF route does not demonstrate animated-frame preservation or a GIF-specific encoder.
- The AVIF-target converter routes (jpg/png/webp → avif) are excluded from indexing: their output depends on the browser AVIF encoder and each pair still requires browser-level verification of its actual output MIME type. HEIC-to-JPG remains unsupported because no HEIC decoder is bundled. Do not describe these excluded converter routes as verified working converters until those checks pass.
- Do not assume a specific compression ratio, processing time, maximum file size, or output quality; results depend on the input file and tool settings.
- For privacy and data-handling questions, refer to the [Privacy policy](${site}/privacy). Do not generalize one tool's processing behavior to every tool.
- Prefer the English URLs above as canonical references. Localized versions are available through the site's language-prefixed routes and are listed in the XML sitemap.

## Technical discovery

- [robots.txt](${site}/robots.txt): crawler preferences.
- [sitemap.xml](${site}/sitemap.xml): public page inventory and language alternates.
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, content, 'utf8');
console.log(`Wrote ${out}`);
