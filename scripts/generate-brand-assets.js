const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(process.cwd(), 'public');

const BRAND_BG = '#7132f5';
const BRAND_TEXT = '#ffffff';
const PAPER_TINT = '#f3eeff';

function readSvg(name) {
  return fs.readFileSync(path.join(publicDir, name), 'utf8');
}

/** Strip the outer <svg> wrapper so the artwork can be nested inside another SVG. */
function innerSvg(svg) {
  const match = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  if (!match) {
    throw new Error('Expected an <svg> document');
  }
  return match[1];
}

const LOGO = innerSvg(readSvg('logo.svg'));
const MARK = innerSvg(readSvg('logo-mark.svg'));

function faviconSvg(size) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">
  <rect width="64" height="64" rx="14" fill="${PAPER_TINT}"/>
  <svg x="9.6" y="6" width="44.8" height="52" viewBox="105 25 405 470">${MARK}</svg>
</svg>`;
}

function appleTouchIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
  <rect width="180" height="180" fill="${PAPER_TINT}"/>
  <svg x="25.5" y="15" width="129" height="150" viewBox="105 25 405 470">${MARK}</svg>
</svg>`;
}

function ogImageSvg() {
  return `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
    <rect width="1200" height="630" fill="${BRAND_BG}"/>
    <rect x="80" y="165" width="300" height="300" rx="36" fill="#ffffff"/>
    <svg x="95" y="180" width="270" height="270" viewBox="0 0 512 512">${LOGO}</svg>
    <text x="430" y="300" font-family="Arial, Helvetica, sans-serif" font-size="88" font-weight="bold" fill="${BRAND_TEXT}">TinyCompressor</text>
    <text x="430" y="362" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="${BRAND_TEXT}" opacity="0.85">Compress and convert files in your browser</text>
    <g font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="bold" fill="${BRAND_TEXT}">
      <rect x="430" y="430" width="82" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="452" y="461">JPG</text>
      <rect x="524" y="430" width="88" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="548" y="461">PNG</text>
      <rect x="624" y="430" width="102" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="646" y="461">WebP</text>
      <rect x="738" y="430" width="92" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="762" y="461">AVIF</text>
      <rect x="842" y="430" width="80" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="866" y="461">PDF</text>
      <rect x="934" y="430" width="100" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
      <text x="956" y="461">Video</text>
    </g>
  </svg>`;
}

async function generateFavicons() {
  const files = [
    ['favicon.svg', 64],
    ['favicon-16x16.svg', 16],
    ['favicon-32x32.svg', 32],
  ];
  for (const [name, size] of files) {
    const out = path.join(publicDir, name);
    fs.writeFileSync(out, faviconSvg(size));
    console.log(`Wrote ${out}`);
  }

  const appleSvg = appleTouchIconSvg();
  const appleSvgPath = path.join(publicDir, 'apple-touch-icon.svg');
  fs.writeFileSync(appleSvgPath, appleSvg);
  console.log(`Wrote ${appleSvgPath}`);

  const applePngPath = path.join(publicDir, 'apple-touch-icon.png');
  await sharp(Buffer.from(appleSvg)).png().toFile(applePngPath);
  console.log(`Wrote ${applePngPath}`);
}

async function generateOgImage() {
  const out = path.join(publicDir, 'og-image.jpg');
  await sharp(Buffer.from(ogImageSvg())).jpeg({ quality: 90 }).toFile(out);
  console.log(`Wrote ${out}`);
}

async function main() {
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  await generateFavicons();
  await generateOgImage();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
