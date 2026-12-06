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
const outFull = path.join(root, 'public', 'llms-full.txt');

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

// Routes whose label is not "<format> compressor".
const TOOL_LABEL_OVERRIDES = {
  '/compressor/remove-pdf-metadata': 'PDF metadata remover',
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
  return items
    .map((p) => {
      const label = TOOL_LABEL_OVERRIDES[p] ?? `${displayName(p)} compressor`;
      return `- [${label}](${site}${p})`;
    })
    .join('\n');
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

> TinyCompressor currently provides browser-based image, PDF, and video processing tools. Several image format conversion routes (HEIC→JPG and jpg/png/webp pairs) are verified and listed below. HEIC/HEIF decoding runs locally in the browser and files are never uploaded. AVIF-target converter routes are not listed as working tools until browser-level output verification confirms the encoded MIME type, because AVIF encoding depends on the browser.

TinyCompressor's public website is ${site}. English pages use the root URL without an \`/en\` prefix. Portuguese and German use \`/pt\` and \`/de\` prefixes. Retired language prefixes (\`/zh\`, \`/es\`, \`/fr\`, \`/ar\`, \`/ja\`, \`/ko\`, \`/ru\`, \`/it\`) permanently redirect (301) to the same English path.

## Main pages

- [Home](${site}/)
- [All tools](${site}/tools)
- [Image and file compressors](${site}/compressor)
- [Format converters](${site}/converter)
- [Privacy policy](${site}/privacy)
- [Terms of service](${site}/terms)
- [XML sitemap](${site}/sitemap.xml): discoverable public URLs and language alternates.

## Common tasks

- Compress a JPEG for the web: ${site}/compressor/compress-jpeg
- Reduce a PNG without losing transparency: ${site}/compressor/compress-png
- Convert PNG to JPG: ${site}/converter/convert-png-to-jpg
- Convert JPG to WebP: ${site}/converter/convert-jpg-to-webp
- Remove author and software metadata from a PDF: ${site}/compressor/remove-pdf-metadata
- Resize an image for a website: ${site}/compressor/resize
- Compress several images at once: ${site}/compressor/compress-jpeg

## Image compression tools

${toolList(imageTools)}

## Document and video tools

${toolList(docVideoTools)}

## Format conversion tools

${converterList(converterTools) || '- (none listed yet)'}

## Product and content guidance

- Use each tool page as the authoritative source for its current supported inputs, options, limitations, and instructions. Do not infer support for additional formats from the tool's name.
- PNG compression is lossless; a quality slider does not change PNG output in the same way it changes JPEG/WebP/AVIF output.
- The homepage quick compressor accepts one verified image at a time and does not offer an exact target-size (KB) input. Multi-file work is handed to the full compressor workspace.
- The BMP and GIF compressor routes are not listed as indexable tools because their current processing implementations need review. The GIF route does not demonstrate animated-frame preservation or a GIF-specific encoder.
- HEIC-to-JPG is a verified route: HEIC/HEIF is decoded locally in the browser (heic2any/libheif), then encoded to JPG at the selected quality. Only the English route is indexed; the Portuguese and German HEIC routes remain noindex. HEIC metadata is not carried into the JPG output.
- The AVIF-target converter routes (jpg/png/webp → avif) are excluded from indexing: their output depends on the browser AVIF encoder and each pair still requires browser-level verification of its actual output MIME type. Do not describe these excluded converter routes as verified working converters until those checks pass.
- Do not assume a specific compression ratio, processing time, maximum file size, or output quality; results depend on the input file and tool settings.
- For privacy and data-handling questions, refer to the [Privacy policy](${site}/privacy). Do not generalize one tool's processing behavior to every tool.
- Prefer the English URLs above as canonical references. Portuguese and German versions use the \`/pt\` and \`/de\` prefixes and are listed in the XML sitemap. Retired locale prefixes 301 to the same English path.

## Technical discovery

- [robots.txt](${site}/robots.txt): crawler preferences.
- [sitemap.xml](${site}/sitemap.xml): public page inventory and language alternates.

## Full specification

- [llms-full.txt](${site}/llms-full.txt): detailed processing model, supported formats, limits and caveats for AI retrieval.
`;

const fullContent = `# TinyCompressor — Full Specification

> TinyCompressor provides browser-based image, PDF and video processing tools. Image and PDF files are processed locally in the browser and are not uploaded to a server. Video processing uses FFmpeg.wasm; its runtime may be downloaded from a CDN, while the file itself is decoded and encoded in the browser.

Canonical site: ${site}. English pages use root URLs; Portuguese and German use /pt and /de. Retired locale prefixes 301 to the same English path. The public page inventory is listed in ${site}/sitemap.xml.

## Processing model

- Image and PDF tools run in the browser; no account or file upload is required.
- Video processing uses a browser FFmpeg.wasm runtime that may be fetched from a CDN before processing. Source files are processed locally.
- Adding files does not automatically process them; the user starts a batch manually.
- Results are offered as downloads. The site does not store user files on a server.
- Actual speed and success depend on device memory/CPU, input size and browser capabilities. No fixed processing time, compression ratio or maximum file size is guaranteed.
- HEIC-to-JPG decoding is supported locally in the browser. AVIF-target conversion and the GIF/BMP compressor routes are experimental and excluded from indexing until verified.

## Image compression

- JPEG: quality and progressive options.
- PNG: lossless compression and optimization level.
- WebP: quality and lossless toggle.
- AVIF: quality and speed settings; browser AVIF support is required.
- Resize: longest-edge maximum dimension, preserving aspect ratio.
- GIF/BMP: routes exist but are not advertised as verified/indexable compressors; GIF animated-frame preservation is not demonstrated.

## PDF

- PDF compression rebuilds the file with compact object streams and can remove document metadata. Embedded images are not recompressed.
- PDF metadata removal rewrites a PDF without its document information dictionary or XMP metadata streams. Visible content is unchanged, and metadata inside embedded images is not modified.
- Neither PDF tool performs OCR or text extraction.

## Video

- Video compression uses FFmpeg.wasm with a simple fallback engine.
- For some already-compressed or short inputs, the output can be larger than the source. Results vary by input and settings.

## Format conversion

- Verified/indexed pairs: HEIC→JPG, JPG↔PNG, JPG↔WebP, PNG↔WebP.
- HEIC/HEIF input is decoded locally in the browser for the HEIC→JPG route. HEIC metadata is not preserved in the JPG output.
- AVIF-target pairs are not indexed; output depends on browser AVIF encoding and has not been verified for every source pair.
- Conversion re-encodes the image; quality and metadata handling depend on the tool and selected settings.

## Common tasks

- Compress a JPEG for the web: open ${site}/compressor/compress-jpeg, upload a JPEG, set quality, compare the preview, download. JPEG is lossy; lower quality removes more detail.
- Reduce a PNG without losing transparency: open ${site}/compressor/compress-png. PNG compression is lossless and the quality slider does not apply; convert to WebP when a smaller file is needed.
- Convert PNG to JPG: open ${site}/converter/convert-png-to-jpg. JPG does not support transparency; check the preview before downloading.
- Convert JPG to WebP: open ${site}/converter/convert-jpg-to-webp. Keep a JPG fallback for older browser support.
- Resize an image for a website: open ${site}/compressor/resize; set the longest edge and the tool preserves aspect ratio.
- Compress several images at once: open a compressor page, add files to a batch, set global quality, override individual files, then start one run.

## Format guidance

- JPEG: photographs and broad compatibility; lossy.
- PNG: transparency, screenshots and line art; lossless and usually larger.
- WebP: modern web delivery with lossy or lossless options.
- AVIF: modern compression; browser support and encoding vary.
- PDF: document recompression and metadata removal, not OCR.
- Video: MP4/WebM-oriented workflows; device and browser limits apply.

## Limits and metadata

- No fixed maximum file size is advertised; browser and device memory are the practical constraints.
- Image intake validates dimensions from file headers before decoding; malformed or over-limit images may be rejected.
- PDF processing removes document metadata.
- Image metadata retention depends on the Keep Metadata option where available.
- Do not claim a specific reduction percentage for a format without checking the tool and the input file.

## Canonical references

- Home: ${site}/
- Tools directory: ${site}/tools
- Compressor category: ${site}/compressor
- Converter category: ${site}/converter
- Sitemap: ${site}/sitemap.xml
- Privacy policy: ${site}/privacy
- Tool pages are authoritative for current options; localized pages share the same behavior.
`;

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, content, 'utf8');
fs.writeFileSync(outFull, fullContent, 'utf8');
console.log(`Wrote ${out}`);
console.log(`Wrote ${outFull}`);
