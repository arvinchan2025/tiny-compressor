const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const publicDir = path.join(process.cwd(), 'public');

const BRAND_BG = '#7132f5';
const BRAND_TEXT = '#ffffff';

/** Shared flat file/arrow glyph used by the OG and Apple touch assets. */
const MARK_GLYPH = `
  <path d="M12 7h11l6 6v20H12V7Z" fill="#ffffff"/>
  <path d="M23 7v6h6" fill="${BRAND_BG}"/>
  <path d="M20 17v10m-4.5-4.5L20 27l4.5-4.5" fill="none"
        stroke="${BRAND_BG}" stroke-width="2.8" stroke-linecap="round"
        stroke-linejoin="round"/>
`;

async function generateOgImage() {
  const width = 1200;
  const height = 630;
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${BRAND_BG}"/>
      <g transform="translate(80 80) scale(3.5)">
        ${MARK_GLYPH}
      </g>
      <text x="230" y="235" font-family="Arial, Helvetica, sans-serif" font-size="92" font-weight="bold" fill="${BRAND_TEXT}">TinyCompressor</text>
      <text x="230" y="300" font-family="Arial, Helvetica, sans-serif" font-size="38" fill="${BRAND_TEXT}" opacity="0.85">Compress and convert files in your browser</text>
      <g font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="bold" fill="${BRAND_TEXT}">
        <rect x="230" y="380" width="82" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="252" y="411">JPG</text>
        <rect x="326" y="380" width="88" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="350" y="411">PNG</text>
        <rect x="428" y="380" width="102" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="450" y="411">WebP</text>
        <rect x="544" y="380" width="92" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="568" y="411">AVIF</text>
        <rect x="650" y="380" width="80" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="674" y="411">PDF</text>
        <rect x="744" y="380" width="100" height="46" rx="10" fill="#ffffff" opacity="0.14"/>
        <text x="764" y="411">Video</text>
      </g>
    </svg>
  `;
  const out = path.join(publicDir, 'og-image.jpg');
  await sharp(Buffer.from(svg)).jpeg({ quality: 90 }).toFile(out);
  console.log(`Wrote ${out}`);
}

async function generateAppleTouchIcon() {
  const size = 180;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
      <rect width="40" height="40" fill="${BRAND_BG}"/>
      <g transform="translate(0 0)">
        ${MARK_GLYPH}
      </g>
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
