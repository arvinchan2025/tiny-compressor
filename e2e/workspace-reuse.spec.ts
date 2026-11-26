import { test, expect, Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * TASK-8 Phase C — Cross-batch asset reuse in the Image Workspace.
 *
 * E-REUSE-01 .. E-REUSE-05 (see QA plan).
 *
 * NOTE on store access: the workspace Zustand store is a module-level
 * singleton with NO window exposure and NO per-batch "clear" UI. To exercise
 * the "clear source batch" (E-REUSE-02/03) and "invalid output" (E-REUSE-04)
 * scenarios — which have no UI affordance — this spec captures the real
 * webpack `__webpack_require__` by pushing a probe chunk through the app's own
 * chunk loader, then reaches the store module through the module cache. Module
 * location is name/path-independent: dev builds are found by their full source
 * path, while minified production builds (which mangle module ids and export
 * names) are found by a runtime "behavior fingerprint" — the exported hook
 * whose `getState()` exposes the workspace shape. The same harness therefore
 * works against both `next dev` and `next start` (production) bundles. This
 * is a read/drive technique against the app's own live store (the same
 * instance the UI subscribes to); it does NOT modify any source file.
 *
 * KNOWN PRE-EXISTING ISSUE (documented, not introduced by Phase C): the shared
 * `t` function in hooks/useTranslation.ts interpolates `{{var}}` as `{value}`
 * (single-brace regex), so interpolated labels rendered as e.g. "From {Batch
 * {1}}" instead of "From Batch 1". This affected Phase B workspace strings too
 * ("Start Processing ({0} files)"). FIXED for the Phase C reuse keys in
 * TASK-8 Phase C (Review #8): the 11 locale `operation.json` files now use
 * single-brace `{var}` placeholders, so the reuse UI renders "From Batch 1",
 * "Reused from Batch 1", and "2 assets". The assertions below verify the real
 * rendered English text contains no literal braces.
 *
 * KNOWN PHASE-C DEFECT (documented in the QA report): the reuse picker was
 * rendered inside a `card-glass` container whose `backdrop-filter` created a
 * containing block for the modal's `position: fixed` overlay, so the overlay
 * was only as tall as the intake panel and the "Add selected" button was
 * covered by page content — a real mouse click could not reach it. FIXED by
 * rendering the modal through a React portal to `document.body` (D1), so the
 * overlay is full-viewport again. The spec now drives the confirm button with
 * a real mouse click to prove the fix in a browser.
 */

const PNG = path.join(__dirname, 'fixtures', 'test-image.png');
const JPG = path.join(__dirname, 'fixtures', 'test-small.jpg');

/** Capture the real webpack require once per page load. */
async function captureRequire(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as any;
    if (!w.__capturedRequire) {
      w.webpackChunk_N_E.push([
        ['__probe_capture__'],
        {},
        function (__webpack_require__: any) {
          w.__capturedRequire = __webpack_require__;
        },
      ]);
    }
  });
}

/**
 * The workspace Zustand store is a module-level singleton that the UI
 * subscribes to, but it is not exposed on window. The harness reaches it
 * through the real webpack runtime module cache (captured via
 * `captureRequire`). Dev builds keep full source paths as module ids and
 * export names, so they can be located directly. Production builds minify
 * both, so the module is located by a runtime "behavior fingerprint" instead:
 * iterate cached modules and find the one exporting a state hook whose
 * `getState()` carries the workspace shape (`workspace` + `currentBatchByTool`).
 * The found module id is cached on `window` per page to keep lookup cheap.
 */
async function ensureStoreId(page: Page): Promise<string> {
  const cached = await page.evaluate(() => (window as any).__workspaceStoreModuleId as string | undefined);
  if (cached) return cached;
  const storeId = await page.evaluate(() => {
    const w = window as any;
    const req = w.__capturedRequire;
    const isStoreLike = (c: any): boolean =>
      typeof c === 'function' && typeof c.getState === 'function';
    const matchesWorkspace = (c: any): boolean => {
      try {
        const st = c.getState();
        return !!st && !!st.workspace && typeof st.workspace === 'object' && !!st.currentBatchByTool;
      } catch {
        return false;
      }
    };
    const ids = Object.keys(req.m);
    // Dev fast path: full source path in the module cache.
    const byPath = ids.find((id: string) => id.includes('components/workspace/store.ts'));
    if (byPath) {
      try {
        const s = req(byPath).useWorkspaceStore;
        if (isStoreLike(s) && matchesWorkspace(s)) return byPath;
      } catch {
        /* fall through to the fingerprint scan */
      }
    }
    // Production: inspect already-populated exports first, then force-execute
    // remaining modules once (the store chunk executes lazily on hydration).
    for (const execute of [false, true]) {
      for (const id of ids) {
        let ex: any;
        try {
          ex = execute ? req(id) : req.m[id].exports;
        } catch {
          continue;
        }
        const candidates: any[] = [ex, ex && ex.default];
        if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
          for (const k of Object.keys(ex)) candidates.push(ex[k]);
        }
        for (const c of candidates) {
          if (isStoreLike(c) && matchesWorkspace(c)) return id;
        }
      }
    }
    return '';
  });
  if (!storeId) throw new Error('workspace store module not found');
  await page.evaluate((v) => { (window as any).__workspaceStoreModuleId = v; }, storeId);
  return storeId;
}

/** Call a store action by name with args (runs in the page context). */
async function storeAction(
  page: Page,
  action: string,
  ...args: unknown[]
): Promise<unknown> {
  await captureRequire(page);
  const storeId = await ensureStoreId(page);
  return page.evaluate(
    ({ storeId, action, args }) => {
      const w = window as any;
      const req = w.__capturedRequire;
      const ex = req(storeId);
      const candidates: any[] = [ex, ex && ex.default];
      if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
        for (const k of Object.keys(ex)) candidates.push(ex[k]);
      }
      const store = candidates.find((c: any) => {
        if (typeof c !== 'function' || typeof c.getState !== 'function') return false;
        try {
          const st = c.getState();
          return !!(st && st.workspace && typeof st.workspace === 'object' && st.currentBatchByTool);
        } catch {
          return false;
        }
      });
      if (!store) throw new Error('workspace store hook not resolved');
      const fn = store.getState()[action];
      if (typeof fn !== 'function') throw new Error('no action ' + action);
      return fn(...args);
    },
    { storeId, action, args }
  );
}

/** Read store state through a selector (runs in the page context). */
async function storeRead<T>(
  page: Page,
  selector: (s: any) => T
): Promise<T> {
  await captureRequire(page);
  const storeId = await ensureStoreId(page);
  return page.evaluate(
    ({ storeId, selSrc }) => {
      const w = window as any;
      const req = w.__capturedRequire;
      const ex = req(storeId);
      const candidates: any[] = [ex, ex && ex.default];
      if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
        for (const k of Object.keys(ex)) candidates.push(ex[k]);
      }
      const store = candidates.find((c: any) => {
        if (typeof c !== 'function' || typeof c.getState !== 'function') return false;
        try {
          const st = c.getState();
          return !!(st && st.workspace && typeof st.workspace === 'object' && st.currentBatchByTool);
        } catch {
          return false;
        }
      });
      if (!store) throw new Error('workspace store hook not resolved');
      const sel = new Function('s', 'return (' + selSrc + ')(s)');
      return sel(store.getState());
    },
    { storeId, selSrc: selector.toString() }
  );
}

/** Wait until the current compress batch reaches a terminal status. */
async function waitForBatchTerminal(page: Page, timeout = 90_000): Promise<void> {
  await captureRequire(page);
  const storeId = await ensureStoreId(page);
  await page.waitForFunction(
    ({ storeId }) => {
      const w = window as any;
      const req = w.__capturedRequire;
      const ex = req(storeId);
      const candidates: any[] = [ex, ex && ex.default];
      if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
        for (const k of Object.keys(ex)) candidates.push(ex[k]);
      }
      const store = candidates.find((c: any) => {
        if (typeof c !== 'function' || typeof c.getState !== 'function') return false;
        try {
          const st = c.getState();
          return !!(st && st.workspace && typeof st.workspace === 'object' && st.currentBatchByTool);
        } catch {
          return false;
        }
      });
      if (!store) return false;
      const s = store.getState();
      const batchId = s.currentBatchByTool['compress'];
      const batch = s.workspace.batches[batchId];
      if (!batch) return false;
      return (
        batch.status === 'completed' ||
        batch.status === 'partially-failed' ||
        batch.status === 'fully-failed' ||
        batch.status === 'cancelled'
      );
    },
    { storeId },
    { timeout }
  );
}

/** Upload a file through the real file input and wait for intake. */
async function uploadFile(page: Page, filePath: string): Promise<void> {
  const input = page.locator('input[type="file"]');
  await expect(input).toBeAttached();
  await input.setInputFiles(filePath);
  const name = path.basename(filePath);
  await expect(page.getByText(name, { exact: true }).first()).toBeVisible({
    timeout: 15_000,
  });
}

/** Open the reuse picker and return its locator. */
function reusePicker(page: Page) {
  return page.locator('[role="dialog"]').filter({ hasText: 'Reuse from Workspace' });
}

/** Open the picker, select an asset row by name, and confirm via mouse click. */
async function pickAndConfirm(page: Page, assetName: string): Promise<void> {
  await page.locator('button:has-text("Reuse from Workspace")').click();
  const picker = reusePicker(page);
  await expect(picker).toBeVisible();
  await picker
    .locator('li')
    .filter({ hasText: assetName })
    .locator('input[type="checkbox"]')
    .check();
  // D1 portal fix: the modal is portaled to document.body, so the fixed
  // overlay is full-viewport and the confirm button is reachable by a real
  // mouse click (no keyboard workaround needed).
  const addBtn = picker.getByRole('button', { name: 'Add selected' });
  await addBtn.click();
  await expect(picker).toBeHidden();
}
test.describe('E-REUSE cross-batch asset reuse', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!fs.existsSync(PNG), 'test-image.png fixture missing');
    test.skip(!fs.existsSync(JPG), 'test-small.jpg fixture missing');
    await page.goto('/compressor/compress-jpeg', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1, h2').first()).toBeVisible();
    await captureRequire(page);
  });

  test('E-REUSE-01: picker groups by source batch, shows type badges, excludes target batch own assets', async ({
    page,
  }) => {
    // Batch A: upload + process to completion.
    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);
    await expect(
      page
        .locator('section[aria-labelledby="workspace-results-title"]')
        .getByRole('button', { name: 'Download' })
        .first()
    ).toBeVisible({ timeout: 15_000 });

    // Batch B (target): create + add its own file.
    await page.locator('button:has-text("New Batch")').click();
    await uploadFile(page, JPG);

    // Open the reuse picker.
    await page.locator('button:has-text("Reuse from Workspace")').click();
    const picker = reusePicker(page);
    await expect(picker).toBeVisible();

    // Grouped by source batch: a "From ..." group heading exists.
    await expect(picker.locator('h3').filter({ hasText: 'From' })).toHaveCount(1);

    // Group heading renders the real interpolated English string (no braces).
    const groupHeading = picker.locator('h3').filter({ hasText: 'From' });
    await expect(groupHeading).toHaveText('From Batch 1');
    await expect(groupHeading).not.toContainText('{');
    await expect(groupHeading).not.toContainText('}');

    // Count renders without literal braces.
    const countText = picker.getByText('0 assets', { exact: true });
    await expect(countText).toBeVisible();
    await expect(countText).not.toContainText('{');
    await expect(countText).not.toContainText('}');

    // Batch A assets present with type badges.
    await expect(picker.getByText('test-image.png', { exact: true })).toBeVisible();
    await expect(picker.getByText('test-image.jpg', { exact: true })).toBeVisible();
    const originalBadges = await picker.getByText('Original', { exact: true }).count();
    const outputBadges = await picker.getByText('Output', { exact: true }).count();
    expect(originalBadges).toBeGreaterThanOrEqual(1);
    expect(outputBadges).toBeGreaterThanOrEqual(1);

    // Exactly 2 reusable assets (A original + A output) — the target batch's
    // own file (test-small.jpg) must be excluded.
    const checkboxes = picker.locator('input[type="checkbox"]');
    await expect(checkboxes).toHaveCount(2);
    await expect(picker.getByText('test-small.jpg', { exact: true })).toHaveCount(0);
  });

  test('E-REUSE-02: reuse output into batch B; B processes + downloads after source batch A is cleared', async ({
    page,
  }) => {
    // Batch A: upload + process to completion.
    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);
    await expect(
      page
        .locator('section[aria-labelledby="workspace-results-title"]')
        .getByRole('button', { name: 'Download' })
        .first()
    ).toBeVisible({ timeout: 15_000 });

    const sourceBatchId = (await storeRead(
      page,
      (s) => s.currentBatchByTool['compress']
    )) as string;

    // Batch B: create + reuse the OUTPUT asset.
    await page.locator('button:has-text("New Batch")').click();
    await pickAndConfirm(page, 'test-image.jpg');

    // Reused entry present in B with source marker.
    await expect(page.getByText('test-image.jpg', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/Reused from/)).toBeVisible();

    // CLEAR source batch A via the store (no per-batch clear UI exists).
    await storeAction(page, 'clearBatch', sourceBatchId);
    const batchesAfterClear = (await storeRead(
      page,
      (s) => Object.keys(s.workspace.batches)
    )) as string[];
    expect(batchesAfterClear).not.toContain(sourceBatchId);

    // Batch B still processes the reused asset.
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);

    // Result downloadable.
    const downloadPromise = page.waitForEvent('download', { timeout: 20_000 });
    await page
      .locator('section[aria-labelledby="workspace-results-title"]')
      .getByRole('button', { name: 'Download' })
      .first()
      .click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('test-image');
  });
  test('E-REUSE-03: source marker shown on reused entries; stable after clearing source batch; NOT a link', async ({
    page,
  }) => {
    // Batch A: upload + process.
    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);
    const sourceBatchId = (await storeRead(
      page,
      (s) => s.currentBatchByTool['compress']
    )) as string;

    // Batch B: reuse the output.
    await page.locator('button:has-text("New Batch")').click();
    await pickAndConfirm(page, 'test-image.jpg');

    // Marker visible.
    const marker = page.getByText(/Reused from/);
    await expect(marker).toBeVisible();

    // Marker renders the real interpolated English string (no braces).
    await expect(marker).toHaveText('Reused from Batch 1');
    await expect(marker).not.toContainText('{');
    await expect(marker).not.toContainText('}');

    // Marker is NOT a link: no <a> ancestor, no href.
    const isLink = await marker.evaluate((el) => {
      const a = el.closest('a');
      return a !== null || el.hasAttribute('href');
    });
    expect(isLink).toBe(false);

    // Clear source batch A; marker must remain stable.
    await storeAction(page, 'clearBatch', sourceBatchId);
    await expect(marker).toBeVisible();
    await expect(page.getByText(/Reused from/)).toHaveCount(1);
    const isLinkAfter = await marker.evaluate((el) => {
      const a = el.closest('a');
      return a !== null || el.hasAttribute('href');
    });
    expect(isLinkAfter).toBe(false);
  });

  test('E-REUSE-04: reused output with invalid blob shows as Invalid and is excluded from processing', async ({
    page,
  }) => {
    // Batch A: upload + process a real output.
    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);
    const sourceBatchId = (await storeRead(
      page,
      (s) => s.currentBatchByTool['compress']
    )) as string;

    // Corrupt the completed output blob in the store (simulates an output that
    // no longer validates on re-intake — the real pipeline always emits valid
    // images, so this defensive path cannot be reached through the UI alone).
    await captureRequire(page);
    const storeId = await ensureStoreId(page);
    await page.evaluate(({ storeId, sourceBatchId }) => {
      const w = window as any;
      const req = w.__capturedRequire;
      const ex = req(storeId);
      const candidates: any[] = [ex, ex && ex.default];
      if (ex && typeof ex === 'object' && !Array.isArray(ex)) {
        for (const k of Object.keys(ex)) candidates.push(ex[k]);
      }
      const store = candidates.find((c: any) => {
        if (typeof c !== 'function' || typeof c.getState !== 'function') return false;
        try {
          const st = c.getState();
          return !!(st && st.workspace && typeof st.workspace === 'object' && st.currentBatchByTool);
        } catch {
          return false;
        }
      });
      if (!store) throw new Error('workspace store hook not resolved');
      const s = store.getState();
      const batch = s.workspace.batches[sourceBatchId];
      const results = batch.results.map((r: any) =>
        r.status === 'completed' && r.output
          ? {
              ...r,
              output: {
                ...r.output,
                data: new Blob(['this is not an image'], {
                  type: r.output.type,
                }),
              },
            }
          : r
      );
      store.setState({
        workspace: {
          ...s.workspace,
          batches: {
            ...s.workspace.batches,
            [sourceBatchId]: { ...batch, results },
          },
        },
      });
    }, { storeId, sourceBatchId });

    // Batch B: reuse the (now invalid) output through the picker.
    await page.locator('button:has-text("New Batch")').click();
    await pickAndConfirm(page, 'test-image.jpg');

    // Entry shows as Invalid.
    await expect(page.getByText('Invalid').first()).toBeVisible({ timeout: 15_000 });

    // Excluded from processing: Start button disabled (no valid files).
    const startButton = page.locator('button:has-text("Start Processing")');
    await expect(startButton).toBeDisabled();
    await expect(page.getByText('Add at least one valid file to start')).toBeVisible();

    // No bypass: no ENABLED processing-trigger button exists (the Start button
    // is disabled; nav buttons like Compressor/Converter are excluded).
    const enabledProcessButtons = page.locator('button:not([disabled])').filter({
      hasText: /start|process/i,
    });
    await expect(enabledProcessButtons).toHaveCount(0);
  });
  test('E-REUSE-05: clear-workspace after a reuse removes all batches; page stays functional; no console errors', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Batch A: upload + process.
    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForBatchTerminal(page);

    // Batch B: reuse the output.
    await page.locator('button:has-text("New Batch")').click();
    await pickAndConfirm(page, 'test-image.jpg');
    await expect(page.getByText(/Reused from/)).toBeVisible();

    // Clear Workspace via the UI (undownloaded results -> confirm modal).
    await page.locator('button:has-text("Clear Workspace")').click();
    const confirm = page.getByRole('button', { name: 'Confirm' });
    if (await confirm.isVisible().catch(() => false)) {
      await confirm.click({ force: true });
    }

    // All batches removed.
    const batchCount = (await storeRead(
      page,
      (s) => Object.keys(s.workspace.batches).length
    )) as number;
    expect(batchCount).toBe(0);
    // No current batch -> the Original Files panel is not rendered at all.
    await expect(page.getByText('No queued batches').first()).toBeVisible();
    await expect(page.locator('#workspace-original-files-title')).toHaveCount(0);
    await expect(page.locator('input[type="file"]')).toBeAttached();

    // Page remains functional: a fresh upload works.
    await uploadFile(page, JPG);
    await expect(page.getByText('test-small.jpg', { exact: true }).first()).toBeVisible();

    // No console errors (in particular no unrevoked-object-URL errors).
    const urlErrors = consoleErrors.filter(
      (e) => /object url|revoke|createobjecturl|blob:/i.test(e)
    );
    expect(urlErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});


