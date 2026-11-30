/**
 * Capture the real workspace screenshots used by the homepage proof section.
 *
 * Prerequisites:
 *   1. A running app: `npm run dev` or `npx next start -p 3108`
 *   2. `BASE_URL` pointing at it (default http://localhost:3108)
 *
 * The script regenerates the deterministic marketing fixture from the SVG,
 * uploads it to the JPEG compressor, hides the sticky site header and start
 * controls, then writes cropped WebP assets to public/design/.
 *
 * It prints the real file sizes and result text so HOME_PROOF.caption can be
 * kept in sync. No compression percentage is invented here.
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { chromium } = require('playwright');

const root = process.cwd();
const baseUrl = (process.env.BASE_URL || 'http://localhost:3108').replace(/\/+$/, '');
const fixtureSvg = path.join(root, 'scripts/fixtures/marketing-landscape.svg');
const fixtureJpg = path.join(root, 'scripts/fixtures/marketing-landscape.jpg');
const outputDir = path.join(root, 'public/design');

async function ensureFixture() {
  await sharp(fixtureSvg)
    .resize(2400, 1600)
    .jpeg({ quality: 100, chromaSubsampling: '4:4:4' })
    .toFile(fixtureJpg);
  return fixtureJpg;
}

async function waitForWorkspaceResult(page) {
  const download = page.getByRole('button', { name: /Download/i }).first();
  await download.waitFor({ state: 'visible', timeout: 120_000 });
}

async function capture({ name, viewport, dpr }) {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: dpr,
  });

  await page.goto(`${baseUrl}/en/compressor/compress-jpeg`, {
    waitUntil: 'domcontentloaded',
    timeout: 120_000,
  });

  await page.locator('header.sticky').first().evaluate((el) => {
    el.style.display = 'none';
  });
  // Let the workspace client island finish hydrating before firing change.
  await page.waitForTimeout(750);

  const input = page.locator('input[type=file][accept*="image"]').first();
  await input.waitFor({ state: 'attached', timeout: 60_000 });
  await input.setInputFiles(fixtureJpg);

  const start = page.getByRole('button', { name: /Start Processing/i }).first();
  await start.waitFor({ state: 'visible', timeout: 30_000 });
  await start.click();
  await waitForWorkspaceResult(page);

  const resultText = await page
    .getByText(/% smaller/)
    .first()
    .textContent()
    .catch(() => '');
  console.log(`[${name}] result:`, resultText?.trim() ?? '');

  const startAnother = page
    .getByRole('button', { name: /Start another batch/i })
    .first();
  if (await startAnother.count()) {
    await startAnother.evaluate((el) => {
      const panel = el.parentElement;
      if (panel) panel.style.display = 'none';
      else el.style.display = 'none';
    });
  }

  const heading = page.getByRole('heading', { name: 'Image Workspace' }).first();
  const host = heading.locator('xpath=ancestor::section[1]');
  const hostBox = await host.boundingBox();
  const originals = await page.getByRole('heading', { name: 'Original Files' }).first().boundingBox();
  if (!hostBox || !originals) {
    throw new Error('Could not measure the workspace sections');
  }

  const rawPath = path.join(outputDir, `.${name}-workspace-raw.png`);
  await host.screenshot({ path: rawPath });

  const top = Math.max(0, originals.y - hostBox.y - 16);
  const rawMeta = await sharp(rawPath).metadata();
  const cropTop = Math.min(Math.round(top * dpr), (rawMeta.height ?? 0) - 1);
  const cropHeight = Math.min(
    Math.round((hostBox.height - top) * dpr),
    (rawMeta.height ?? 0) - cropTop
  );
  const cropWidth = Math.min(
    Math.round(hostBox.width * dpr),
    rawMeta.width ?? 0
  );
  const cropped = await sharp(rawPath)
    .extract({ left: 0, top: cropTop, width: cropWidth, height: cropHeight })
    .toBuffer();

  const targetWidth = name === 'desktop' ? 1600 : 716;
  const metadata = await sharp(cropped)
    .resize({ width: targetWidth, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(outputDir, `home-workspace-${name}.webp`));

  fs.unlinkSync(rawPath);
  await browser.close();
  return metadata;
}

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });
  await ensureFixture();

  const desktop = await capture({
    name: 'desktop',
    viewport: { width: 1440, height: 1000 },
    dpr: 2,
  });
  const mobile = await capture({
    name: 'mobile',
    viewport: { width: 390, height: 844 },
    dpr: 2,
  });

  console.log('desktop webp', `${desktop.width}x${desktop.height}`);
  console.log('mobile webp', `${mobile.width}x${mobile.height}`);
  console.log('fixture', fs.statSync(fixtureJpg).size, 'bytes');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
