/**
 * ClearWarningsModal tests (D-1 external-review fix).
 *
 * The workspace clear-confirmation modal renders and closes through
 * AccessibleModal. After the D-1 fix, its close button must carry a localized
 * accessible name (`buttons.close` -> `Close`) instead of the raw key.
 *
 * useTranslation is mocked so the inner AccessibleModal resolves its close
 * label deterministically; ClearWarningsModal reads its own texts from the `t`
 * prop. The real zustand store is used and reset per test; `createNewBatch`
 * seeds batches so the confirm path observably clears state.
 */

import { render, screen, fireEvent } from '@testing-library/react';

import ClearWarningsModal from '@/components/workspace/ClearWarningsModal';
import { useWorkspaceStore } from '@/components/workspace/store';
import { createWorkspaceState } from '@/lib/image-processing/workspace/types';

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

const t = (key: string): string => key;

function resetStore(): void {
  useWorkspaceStore.setState({
    workspace: createWorkspaceState('session'),
    currentBatchByTool: {},
    activeRun: {},
    retainedByBatch: {},
    processFileByBatch: {},
    downloadedResultIds: [],
  });
}

function seedBatch(toolId: 'compress' | 'convert'): string {
  return useWorkspaceStore.getState().createNewBatch(toolId, {});
}

beforeEach(resetStore);

describe('ClearWarningsModal (D-1)', () => {
  it('renders the workspace clear-confirmation modal with a localized close button', () => {
    render(<ClearWarningsModal isOpen onClose={jest.fn()} kind="workspace" t={t} />);
    expect(
      screen.getByText('operation.workspace.warnings.clearWorkspaceTitle')
    ).toBeInTheDocument();
    // Close button is rendered by AccessibleModal and is localized (D-1).
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'common.button.close' })).toBeNull();
  });

  it('closes when the close button is clicked', () => {
    const onClose = jest.fn();
    render(<ClearWarningsModal isOpen onClose={onClose} kind="workspace" t={t} />);
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('clears the whole workspace and closes when Confirm is clicked', () => {
    const batchId = seedBatch('compress');
    expect(Object.keys(useWorkspaceStore.getState().workspace.batches)).toHaveLength(1);

    const onClose = jest.fn();
    render(<ClearWarningsModal isOpen onClose={onClose} kind="workspace" t={t} />);
    fireEvent.click(
      screen.getByRole('button', {
        name: 'operation.workspace.warnings.confirm',
      })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(
      useWorkspaceStore.getState().workspace.batches[batchId]
    ).toBeUndefined();
    expect(Object.keys(useWorkspaceStore.getState().workspace.batches)).toHaveLength(0);
  });

  it('clears only the targeted batch for kind="batch"', () => {
    const batchA = seedBatch('compress');
    const batchB = seedBatch('convert');

    const onClose = jest.fn();
    render(
      <ClearWarningsModal
        isOpen
        onClose={onClose}
        kind="batch"
        batchId={batchA}
        t={t}
      />
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'operation.workspace.warnings.confirm',
      })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(
      useWorkspaceStore.getState().workspace.batches[batchA]
    ).toBeUndefined();
    expect(
      useWorkspaceStore.getState().workspace.batches[batchB]
    ).toBeDefined();
  });

  it('renders a batch clear title for kind="batch"', () => {
    const batchId = seedBatch('compress');
    render(
      <ClearWarningsModal
        isOpen
        onClose={jest.fn()}
        kind="batch"
        batchId={batchId}
        t={t}
      />
    );
    expect(
      screen.getByText('operation.workspace.warnings.clearBatchTitle')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });
});
