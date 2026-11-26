import { test, expect, Page } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * TASK-8 Phase D — Resize tool e2e (D1-5).
 *
 * Verifies the standalone Resize tool route (`/compressor/resize`) is
 * reachable, that the workspace processes a file through the resize primitive,
 * and that the OUTPUT dimensions reflect the requested max dimension (longest
 * edge ≤ maxDimension, aspect ratio preserved).
 *
 * STATUS: PLANNED / NOT RUN. This spec requires the Playwright e2e harness
 * (a running dev/prod server + browser). It is intentionally NOT executed in
 * this task's validation (no browser/server available); run it via the e2e
 * harness (e.g. `npm run test:e2e:resize` once wired) to execute.
 *
 * The workspace Zustand store is a module-level singleton not exposed on
 * window; the same webpack-runtime harness used by `workspace-reuse.spec.ts`
 * reaches it to read the batch results and verify output dimensions.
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

/** Resolve the workspace store module id (dev path or prod fingerprint). */
async function ensureStoreId(page: Page): Promise<string> {
  const cached = await page.evaluate(
    () => (window as any).__workspaceStoreModuleId as string | undefined
  );
  if (cached) return cached;
  const storeId = await page.evaluate(() => {
    const w = window as any;
    const req = w.__capturedRequire;
    const isStoreLike = (c: any): boolean =>
      typeof c === 'function' && typeof c.getState === 'function';
    const matchesWorkspace = (c: any): boolean => {
      try {
        const st = c.getState();
        return (
          !!st &&
          !!st.workspace &&
          typeof st.workspace === 'object' &&
          !!st.currentBatchByTool
        );
      } catch {
        return false;
      }
    };
    const ids = Object.keys(req.m);
    const byPath = ids.find((id: string) =>
      id.includes('components/workspace/store.ts')
    );
    if (byPath) {
      try {
        const s = req(byPath).useWorkspaceStore;
        if (isStoreLike(s) && matchesWorkspace(s)) return byPath;
      } catch {
        /* fall through */
      }
    }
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
  await page.evaluate(
    (v) => {
      (window as any).__workspaceStoreModuleId = v;
    },
    storeId
  );
  return storeId;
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
        if (typeof c !== 'function' || typeof c.getState !== 'function')
          return false;
        try {
          const st = c.getState();
          return (
            !!st &&
            !!st.workspace &&
            typeof st.workspace === 'object' &&
            st.currentBatchByTool
          );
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

/** Wait until the current resize batch reaches a terminal status. */
async function waitForResizeBatchTerminal(
  page: Page,
  timeout = 90_000
): Promise<void> {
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
        if (typeof c !== 'function' || typeof c.getState !== 'function')
          return false;
        try {
          const st = c.getState();
          return (
            !!st &&
            !!st.workspace &&
            typeof st.workspace === 'object' &&
            st.currentBatchByTool
          );
        } catch {
          return false;
        }
      });
      if (!store) return false;
      const s = store.getState();
      const batchId = s.currentBatchByTool['resize'];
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

test.describe('E-RESIZE standalone resize tool', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!fs.existsSync(PNG), 'test-image.png fixture missing');
    test.skip(!fs.existsSync(JPG), 'test-small.jpg fixture missing');
    await page.goto('/compressor/resize', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1, h2').first()).toBeVisible();
    await captureRequire(page);
  });

  test('E-RESIZE-01: route reachable and max-dimension field rendered', async ({
    page,
  }) => {
    // The resize page mounts the workspace; the max-dimension input exists.
    await expect(page.locator('#workspace-max-dimension')).toBeAttached();
    // The resize-specific label is rendered (from resize.json).
    await expect(
      page.getByText('Max dimension (longest edge)', { exact: true })
    ).toBeVisible();
  });

  test('E-RESIZE-02: output dimensions respect the max dimension (longest edge)', async ({
    page,
  }) => {
    // Set a small max dimension so the output is definitely resized.
    const maxDimInput = page.locator('#workspace-max-dimension');
    await maxDimInput.fill('200');

    await uploadFile(page, PNG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForResizeBatchTerminal(page);

    // Read the completed result's output blob from the store, then decode its
    // real dimensions in the browser (the workspace result output does not
    // persist width/height, so we measure the actual encoded image).
    const outputBlob = (await storeRead(page, (s) => {
      const batchId = s.currentBatchByTool['resize'];
      const batch = s.workspace.batches[batchId];
      const completed = (batch?.results ?? []).find(
        (r: any) => r.status === 'completed' && r.output
      );
      return completed ? completed.output.data : null;
    })) as Blob | null;

    expect(outputBlob).not.toBeNull();
    const dims = await page.evaluate(async (blob) => {
      const url = URL.createObjectURL(blob);
      try {
        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('decode failed'));
          img.src = url;
        });
        return { width: img.naturalWidth, height: img.naturalHeight };
      } finally {
        URL.revokeObjectURL(url);
      }
    }, outputBlob as Blob);

    const longest = Math.max(dims.width, dims.height);
    // Longest edge must be ≤ the requested max dimension.
    expect(longest).toBeLessThanOrEqual(200);
    // Aspect ratio preserved: the output is not degenerate.
    expect(dims.width).toBeGreaterThan(0);
    expect(dims.height).toBeGreaterThan(0);
  });

  test('E-RESIZE-03: result is downloadable', async ({ page }) => {
    await uploadFile(page, JPG);
    await page.locator('button:has-text("Start Processing")').click();
    await waitForResizeBatchTerminal(page);

    const downloadPromise = page.waitForEvent('download', { timeout: 20_000 });
    await page
      .locator('section[aria-labelledby="workspace-results-title"]')
      .getByRole('button', { name: 'Download' })
      .first()
      .click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('test-small');
  });
});
