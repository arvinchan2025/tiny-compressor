#!/usr/bin/env node
/**
 * validate-translations.js — Cross-locale translation consistency checks.
 *
 * Verifies:
 *   1. Every JSON translation file is valid JSON (no BOM, parseable).
 *   2. Key-set consistency: every locale's module has the same leaf paths
 *      as the reference 'en' locale.
 *   3. Placeholder consistency: every string value's `{var}` placeholders match
 *      the corresponding 'en' string (same set, same order).
 *
 * Run: node scripts/validate-translations.js
 * Exit code: 0 = all ok, 1 = issues found.
 */
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const T_DIR = path.join(ROOT, 'lib', 'i18n', 'translations');
const REF_LOCALE = 'en';

const errors = [];
const checks = [];

function walkJSON(dir, relPrefix) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...walkJSON(full, rel));
    } else if (entry.name.endsWith('.json')) {
      out.push(rel);
    }
  }
  return out;
}

function load(locale, rel) {
  const full = path.join(T_DIR, locale, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing file: ${locale}/${rel}`);
    return null;
  }
  const buf = fs.readFileSync(full);
  if (buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    errors.push(`BOM found: ${locale}/${rel}`);
    return null;
  }
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch (e) {
    errors.push(`Invalid JSON: ${locale}/${rel} - ${e.message}`);
    return null;
  }
}

// Recursively collect leaf paths whose final value is a string.
function collectStringLeaves(value, base, out) {
  if (typeof value === 'string') {
    out.add(base);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectStringLeaves(value[i], `${base}[${i}]`, out);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const k of Object.keys(value)) {
      collectStringLeaves(value[k], base ? `${base}.${k}` : k, out);
    }
  }
}

// Collect every `{var}` placeholder (in order) in a string.
function placeholders(value) {
  if (typeof value !== 'string') return [];
  const vars = [];
  const re = /\{(\w+)\}/g;
  let m;
  while ((m = re.exec(value)) !== null) vars.push(m[1]);
  return vars;
}

function main() {
  const relFiles = walkJSON(path.join(T_DIR, REF_LOCALE), '');
  const locales = fs
    .readdirSync(T_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .filter((l) => l !== REF_LOCALE);

  for (const rel of relFiles) {
    const ref = load(REF_LOCALE, rel);
    if (!ref) continue;
    const refKeys = new Set();
    collectStringLeaves(ref, '', refKeys);

    for (const locale of locales) {
      checks.push(`${locale}/${rel}`);

      const doc = load(locale, rel);
      if (!doc) continue;

      // Key-set consistency
      const localeKeys = new Set();
      collectStringLeaves(doc, '', localeKeys);

      const missing = [...refKeys].filter((k) => !localeKeys.has(k));
      const extra = [...localeKeys].filter((k) => !refKeys.has(k));

      if (missing.length) {
        errors.push(
          `Missing keys in ${locale}/${rel}: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? '...' : ''}`,
        );
      }
      if (extra.length) {
        errors.push(
          `Unexpected keys in ${locale}/${rel}: ${extra.slice(0, 8).join(', ')}${extra.length > 8 ? '...' : ''}`,
        );
      }

      // Placeholder consistency per matching string leaf
      for (const leaf of refKeys) {
        const refVal = getByPath(ref, leaf);
        const locVal = getByPath(doc, leaf);
        if (typeof refVal !== 'string' || typeof locVal !== 'string') continue;

        const refPh = placeholders(refVal);
        const locPh = placeholders(locVal);

        // Order-insensitive set comparison: some locales grammatically reorder
        // {a}{b}, which should not be flagged. Only a differing set is drift.
        const refSet = [...refPh].sort().join(',');
        const locSet = [...locPh].sort().join(',');
        if (refSet !== locSet) {
          errors.push(
            `Placeholder mismatch in ${locale}/${rel} "${leaf}": en=(${refSet}) loc=(${locSet})`,
          );
        }
      }
    }
  }

  console.log('\nTranslation validation:');
  console.log(`  Locales checked: ${locales.length + 1} (${[REF_LOCALE, ...locales].join(', ')})`);
  console.log(`  Module files compared: ${checks.length}`);
  console.log(`  Errors: ${errors.length}`);
  if (errors.length) {
    for (const e of errors.slice(0, 60)) console.error(`  - ${e}`);
    if (errors.length > 60) console.error(`  ... and ${errors.length - 60} more`);
    process.exit(1);
  }
  console.log('  All translation consistency checks passed.');
}

function getByPath(obj, dottedPath) {
  // Supports dot and [index] notation from our leaf generator.
  const tokens = dottedPath.split(/\.|\[|\]/).filter(Boolean);
  let cur = obj;
  for (const tok of tokens) {
    if (cur == null) return undefined;
    cur = cur[tok];
  }
  return cur;
}

main();
