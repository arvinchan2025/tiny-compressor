const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(process.cwd(), 'public');

const BRAND_BG = '#3b82f6';
const BRAND_TEXT = '#ffffff';

async function generateOgImage() {
  const width = 1200;
  const height = 630;
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${BRAND_BG}"/>
          <stop offset="100%" stop-color="#1d4ed8"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#bg)"/>
      <text x="60" y="360" font-family="Arial, Helvetica, sans-serif" font-size="96" font-weight="bold" fill="${BRAND_TEXT}">TinyCompressor</text>
      <text x="60" y="440" font-family="Arial, Helvetica, sans-serif" font-size="44" fill="${BRAND_TEXT}" opacity="0.9">Free Online Image Compression &amp; Conversion Tools</text>
    </svg>
  `;
  const out = path.join(publicDir, 'og-image.jpg');
  await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(out);
  console.log(`Wrote ${out}`);
}

async function generateAppleTouchIcon() {
  const size = 180;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" rx="36" fill="${BRAND_BG}"/>
      <text x="50%" y="56%" font-family="Arial, Helvetica, sans-serif" font-size="110" font-weight="bold" fill="${BRAND_TEXT}" text-anchor="middle" dominant-baseline="middle">TC</text>
    </svg>
  `;
  const out = path.join(publicDir, 'apple-touch-icon.png');
  await sharp(Buffer.from(svg)).png().toFile(out);
  console.log(`Wrote ${out}`);
}

async function main() {
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
  await generateOgImage();
  await generateAppleTouchIcon();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
