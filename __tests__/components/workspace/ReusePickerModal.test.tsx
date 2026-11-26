/**
 * ReusePickerModal tests (C1c).
 *
 * Focused module mock of the workspace store: `useWorkspaceStore` applies the
 * selector to a controllable state, `workspaceStoreSelectors.reusableAssets`
 * mimics the D21 derivation (excludes the target batch's own assets), and
 * `getState().reuseAssets` is a spy. AccessibleModal's useTranslation is
 * mocked so the modal renders deterministically (same pattern as
 * ClearWarningsModal.test.tsx).
 */

import { render, screen, fireEvent } from '@testing-library/react';

import ReusePickerModal from '@/components/workspace/ReusePickerModal';
import {
  useWorkspaceStore,
  workspaceStoreSelectors,
} from '@/components/workspace/store';
import type { ReusableAsset } from '@/lib/image-processing/workspace/reuse';
import operationEn from '@/lib/i18n/translations/en/common/operation.json';

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string) => (key === 'buttons.close' ? 'Close' : key),
    locale: 'en',
    isLoading: false,
    switchLocale: jest.fn(),
    availableLocales: [],
    availableModules: [],
  }),
}));

jest.mock('@/components/workspace/store', () => ({
  useWorkspaceStore: jest.fn(),
  workspaceStoreSelectors: {
    reusableAssets: jest.fn(),
  },
}));

const useWorkspaceStoreMock = useWorkspaceStore as jest.Mock;
const reusableAssetsMock = workspaceStoreSelectors.reusableAssets as jest.Mock;
const mockReuseAssets = jest.fn();

/**
 * Faithful replica of createTranslationFunction (hooks/useTranslation.ts:23),
 * driven by the REAL English translation data so these component tests catch
 * translation-data vs runtime-format mismatches (Review #8 requirement 4).
 */
const createTranslationFunction = (
  translations: Record<string, any>,
  _locale = 'en'
): ((
  key: string,
  params?: Record<string, string | number | boolean> & {
    returnObjects?: boolean;
  }
) => any) => {
  return (key, params) => {
    // Empty translations → return the key itself (avoids hydration errors).
    if (Object.keys(translations).length === 0) {
      return key;
    }
    const keys = key.split('.');
    let value: any = translations;
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Missing segment → return the raw dotted key.
        return key;
      }
    }
    if (params?.returnObjects) {
      return value;
    }
    if (typeof value === 'string') {
      if (params) {
        return value.replace(/\{(\w+)\}/g, (m, k) =>
          params?.[k] !== undefined ? String(params[k]) : m
        );
      }
      return value;
    }
    return key;
  };
};

const t = createTranslationFunction(operationEn as Record<string, any>);

let mockCurrentBatchByTool: Record<string, string> = {};
let mockBatches: Record<string, { id: string; status: string }> = {};
let mockAssets: ReusableAsset[] = [];

const makeAsset = (overrides: Partial<ReusableAsset>): ReusableAsset => ({
  id: 'reuse_1',
  sourceBatchId: 'b1',
  sourceBatchSeq: 1,
  kind: 'original',
  name: 'a.png',
  size: 3,
  type: 'image/png',
  file: new File([new Uint8Array([1, 2, 3])], 'a.png', { type: 'image/png' }),
  sourceEntryId: 'f1',
  ...overrides,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockCurrentBatchByTool = {};
  mockBatches = {};
  mockAssets = [];
  useWorkspaceStoreMock.mockImplementation((selector: (s: unknown) => unknown) =>
    selector({
      currentBatchByTool: mockCurrentBatchByTool,
      workspace: { batches: mockBatches },
    })
  );
  // Mimic the real D21 derivation: exclude the target batch's own assets.
  reusableAssetsMock.mockImplementation((_s: unknown, batchId: string) =>
    mockAssets.filter((a) => a.sourceBatchId !== batchId)
  );
  (useWorkspaceStore as unknown as { getState: () => unknown }).getState =
    () => ({ reuseAssets: mockReuseAssets });
});

describe('ReusePickerModal (C1c)', () => {
  it('renders groups in source batch seq order with batchLabel headings (D23)', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b2',
        sourceBatchSeq: 2,
        kind: 'output',
        name: 'out.png',
        blob: new Blob(['x']),
        outputName: 'out.png',
      }),
      makeAsset({
        id: 'a2',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
      makeAsset({
        id: 'a3',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'output',
        name: 'b.png',
        blob: new Blob(['x']),
        outputName: 'b.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);

    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings).toHaveLength(2);
    expect(headings[0]).toHaveTextContent('From Batch 1');
    expect(headings[1]).toHaveTextContent('From Batch 2');
    expect(screen.getByText('a.png')).toBeInTheDocument();
    expect(screen.getByText('b.png')).toBeInTheDocument();
    expect(screen.getByText('out.png')).toBeInTheDocument();

    // Regression (Review #8): rendered text must be runtime-compatible — no
    // literal braces anywhere in the dialog (fails if a translation key ever
    // regresses to `{{...}}`).
    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).not.toContain('{');
    expect(dialog.textContent).not.toContain('}');
  });

  it('shows Original/Output type badges per asset', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
      makeAsset({
        id: 'a2',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'output',
        name: 'b.png',
        blob: new Blob(['x']),
        outputName: 'b.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);
    expect(screen.getByText('Original')).toBeInTheDocument();
    expect(screen.getByText('Output')).toBeInTheDocument();
  });

  it('does not list the current batch own assets (D21)', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockBatches = { target: { id: 'target', status: 'queued' } };
    mockAssets = [
      makeAsset({
        id: 'other1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
      makeAsset({
        id: 'self1',
        sourceBatchId: 'target',
        sourceBatchSeq: 2,
        kind: 'output',
        name: 'self.png',
        blob: new Blob(['x']),
        outputName: 'self.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);
    expect(screen.queryByText('self.png')).toBeNull();
    expect(screen.getByText('a.png')).toBeInTheDocument();
  });

  it('renders the modal through a portal to document.body, not inside the panel container (D1)', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockBatches = { target: { id: 'target', status: 'queued' } };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
    ];
    const container = document.createElement('div');
    document.body.appendChild(container);
    try {
      render(
        <ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />,
        { container }
      );

      // Nothing from the modal is inside the panel container.
      expect(container.querySelector('[role="dialog"]')).toBeNull();
      expect(container.textContent).not.toContain('Reuse from Workspace');

      // The dialog (title + confirm) is portaled to document.body.
      const dialog = document.body.querySelector('[role="dialog"]');
      expect(dialog).not.toBeNull();
      expect(dialog).toHaveTextContent('Reuse from Workspace');
      expect(dialog).toHaveTextContent('Add selected');
    } finally {
      container.remove();
    }
  });

  it('D21 exclusion uses the queued-only rule: a terminal current batch assets ARE offered', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockBatches = { target: { id: 'target', status: 'completed' } };
    mockAssets = [
      makeAsset({
        id: 'self1',
        sourceBatchId: 'target',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'self.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);

    // Terminal current batch → reuseAssets targets a FRESH batch → nothing is
    // excluded ('' matches no batch).
    expect(reusableAssetsMock).toHaveBeenCalledWith(expect.anything(), '');
    expect(screen.getByText('self.png')).toBeInTheDocument();
  });

  it('D21 exclusion uses the queued-only rule: a queued current batch assets are NOT offered', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockBatches = { target: { id: 'target', status: 'queued' } };
    mockAssets = [
      makeAsset({
        id: 'self1',
        sourceBatchId: 'target',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'self.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);

    // Queued current batch → reuseAssets appends to it → its own assets are
    // excluded.
    expect(reusableAssetsMock).toHaveBeenCalledWith(expect.anything(), 'target');
    expect(screen.queryByText('self.png')).toBeNull();
  });

  it('confirm forwards defaultGlobals to reuseAssets (fresh-batch seeding)', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockBatches = { target: { id: 'target', status: 'completed' } };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
    ];
    render(
      <ReusePickerModal
        toolId="compress"
        defaultGlobals={{ quality: 80 }}
        t={t}
        onClose={jest.fn()}
      />
    );

    fireEvent.click(screen.getByLabelText('a.png'));
    fireEvent.click(screen.getByRole('button', { name: 'Add selected' }));

    expect(mockReuseAssets).toHaveBeenCalledTimes(1);
    expect(mockReuseAssets).toHaveBeenCalledWith('compress', { quality: 80 }, [
      expect.objectContaining({ id: 'a1' }),
    ]);
  });

  it('shows the empty state when nothing is reusable', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockAssets = [];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);
    expect(screen.getByText('No reusable assets in other batches')).toBeInTheDocument();
  });

  it('confirm calls reuseAssets with the selected assets and closes', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
      makeAsset({
        id: 'a2',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'output',
        name: 'b.png',
        blob: new Blob(['x']),
        outputName: 'b.png',
      }),
    ];
    const onClose = jest.fn();
    render(<ReusePickerModal toolId="compress" t={t} onClose={onClose} />);

    const confirmBtn = screen.getByRole('button', { name: 'Add selected' });
    expect(confirmBtn).toBeDisabled();

    fireEvent.click(screen.getByLabelText('a.png'));
    expect(confirmBtn).toBeEnabled();
    fireEvent.click(confirmBtn);

    expect(mockReuseAssets).toHaveBeenCalledTimes(1);
    expect(mockReuseAssets).toHaveBeenCalledWith('compress', {}, [
      expect.objectContaining({ id: 'a1' }),
    ]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('contains no link elements anywhere in the modal (D20)', () => {
    mockCurrentBatchByTool = { compress: 'target' };
    mockAssets = [
      makeAsset({
        id: 'a1',
        sourceBatchId: 'b1',
        sourceBatchSeq: 1,
        kind: 'original',
        name: 'a.png',
      }),
    ];
    render(<ReusePickerModal toolId="compress" t={t} onClose={jest.fn()} />);
    expect(document.querySelector('a')).toBeNull();
  });
});
