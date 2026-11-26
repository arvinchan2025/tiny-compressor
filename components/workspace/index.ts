/**
 * Workspace UI barrel (TASK-8 Phase B, PART 2).
 *
 * Exports the core workspace components plus the store hook, selectors and
 * processor factories for convenience.
 */

export { default as WorkspaceHost } from './WorkspaceHost';
export type { WorkspaceHostProps } from './WorkspaceHost';

export { default as WorkspacePage } from './WorkspacePage';
export type { WorkspacePageProps } from './WorkspacePage';

export { WorkspaceOperation } from './WorkspaceOperation';
export type { WorkspaceOperationProps } from './WorkspaceOperation';

export { default as FileIntakePanel } from './FileIntakePanel';
export type { FileIntakePanelProps } from './FileIntakePanel';

export { default as OriginalFilesPanel } from './OriginalFilesPanel';
export type { OriginalFilesPanelProps } from './OriginalFilesPanel';

export { default as SettingsPanel } from './SettingsPanel';
export type { SettingsPanelProps } from './SettingsPanel';

export { default as StartControls } from './StartControls';
export type { StartControlsProps } from './StartControls';

export { default as ResultsPanel } from './ResultsPanel';
export type { ResultsPanelProps } from './ResultsPanel';

export { default as BeforeAfterSlider } from './BeforeAfterSlider';
export type { BeforeAfterSliderProps } from './BeforeAfterSlider';

export { default as QueuePanel } from './QueuePanel';
export type { QueuePanelProps } from './QueuePanel';

export { default as ReprocessControls } from './ReprocessControls';
export type { ReprocessControlsProps } from './ReprocessControls';

export { default as ClearWarningsModal } from './ClearWarningsModal';
export type { ClearWarningsModalProps } from './ClearWarningsModal';

export { useWorkspaceLeaveGuard } from './useWorkspaceLeaveGuard';
export type {
  UseWorkspaceLeaveGuardOptions,
  WorkspaceLeaveGuard,
} from './useWorkspaceLeaveGuard';

export { humanBytes, savingsPercent } from './format';

export { useWorkspaceStore, workspaceStoreSelectors } from './store';
export {
  createCompressProcessFile,
  createConvertProcessFile,
  createResizeProcessFile,
} from './processors';
