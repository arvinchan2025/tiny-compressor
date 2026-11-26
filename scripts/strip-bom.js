#!/usr/bin/env node
/**
 * strip-bom.js — Remove UTF-8 BOM (U+FEFF) from all JSON translation files
 * and rewrite them as UTF-8 without BOM.
 *
 * The i18n loader imports these files with `JSON.parse`-style dynamic import;
 * a leading BOM makes them invalid JSON at runtime.
 *
 * Run: node scripts/strip-bom.js
 */
const fs = require('fs');
const path = require('path');

const TRANSLATIONS_DIR = path.join(__dirname, '..', 'lib', 'i18n', 'translations');

function findAllJSON(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...findAllJSON(full));
    } else if (entry.name.endsWith('.json')) {
      out.push(full);
    }
  }
  return out;
}

const files = findAllJSON(TRANSLATIONS_DIR);
const BOM = Buffer.from([0xef, 0xbb, 0xbf]);
let stripped = 0;
let skipped = 0;

for (const file of files) {
  const buf = fs.readFileSync(file);
  if (buf.length >= 3 && buf[0] === BOM[0] && buf[1] === BOM[1] && buf[2] === BOM[2]) {
    const withoutBom = buf.slice(3);
    // Safety: ensure the remaining content is valid JSON before overwriting.
    try {
      JSON.parse(withoutBom.toString('utf8'));
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`✖ Not overwriting ${path.relative(process.cwd(), file)}: content invalid after BOM strip: ${err.message}`);
      skipped += 1;
      continue;
    }
    fs.writeFileSync(file, withoutBom);
    // eslint-disable-next-line no-console
    console.log(`✓ Stripped BOM: ${path.relative(process.cwd(), file)}`);
    stripped += 1;
  }
}

// eslint-disable-next-line no-console
console.log(`\nDone. Stripped: ${stripped}, skipped (invalid after strip): ${skipped}, scanned: ${files.length}`);
if (skipped > 0) process.exitCode = 1;
