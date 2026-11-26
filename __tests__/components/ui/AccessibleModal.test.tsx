/**
 * AccessibleModal tests (D-1 external-review fix).
 *
 * D-1 regression guard: AccessibleModal must load the real `common/ui`
 * translation module. The previous `'common'` module maps to the non-existent
 * `translations/{locale}/common.json`, so `t` always returned the raw key and
 * the close button's accessible name was never localized.
 *
 * useTranslation is mocked here so tests are deterministic: the mock records
 * the requested module and mirrors createTranslationFunction's behavior of
 * returning the raw key for unknown/missing keys. The component's fallback
 * guard must then ensure the close button never surfaces a raw key.
 */

import { render, screen, fireEvent } from '@testing-library/react';

import AccessibleModal from '@/components/ui/AccessibleModal';

const useTranslationMock = jest.fn((module?: string) => ({
  t: (key: string) => (key === 'buttons.close' ? 'Close' : key),
  locale: 'en',
  isLoading: false,
  switchLocale: jest.fn(),
  availableLocales: [],
  availableModules: [],
}));

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: (...args: unknown[]) => useTranslationMock(...args),
}));

function renderModal(overrides: Partial<React.ComponentProps<typeof AccessibleModal>> = {}) {
  const props = {
    isOpen: true,
    onClose: jest.fn(),
    title: 'Modal title',
    size: 'md' as const,
    showCloseButton: true,
    closeOnOverlayClick: true,
    closeOnEscape: true,
    className: '',
    ...overrides,
  };
  return render(
    <AccessibleModal {...props}>
      <p>Modal body</p>
    </AccessibleModal>
  );
}

describe('AccessibleModal (D-1)', () => {
  beforeEach(() => {
    useTranslationMock.mockClear();
    useTranslationMock.mockImplementation(
      (module?: string) => ({
        t: (key: string) => (key === 'buttons.close' ? 'Close' : key),
        locale: 'en',
        isLoading: false,
        switchLocale: jest.fn(),
        availableLocales: [],
        availableModules: [],
      })
    );
  });

  it('loads the `common/ui` translation module, not the broken `common` module', () => {
    renderModal();
    const requestedModules = useTranslationMock.mock.calls.map((c) => c[0]);
    expect(requestedModules).toContain('common/ui');
    expect(requestedModules).not.toContain('common');
  });

  it('gives the close button a localized, non-raw accessible name', () => {
    renderModal();
    const closeButton = screen.getByRole('button', { name: 'Close' });
    expect(closeButton).toHaveAttribute('aria-label', 'Close');
    // The old raw key must never appear as an accessible name.
    expect(screen.queryByRole('button', { name: 'common.button.close' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'buttons.close' })).toBeNull();
  });

  it('falls back to a readable English label when the key cannot be resolved', () => {
    // Unknown key -> `t` returns the raw key (mirrors an empty/missing module).
    useTranslationMock.mockImplementation(() => ({
      t: (key: string) => key,
      locale: 'en',
      isLoading: false,
      switchLocale: jest.fn(),
      availableLocales: [],
      availableModules: [],
    }));
    renderModal();
    const closeButton = screen.getByRole('button', { name: 'Close modal' });
    expect(closeButton).toHaveAttribute('aria-label', 'Close modal');
    // No accessible name may equal the raw key.
    expect(screen.queryByRole('button', { name: 'buttons.close' })).toBeNull();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = jest.fn();
    renderModal({ onClose });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render a close button when showCloseButton is false', () => {
    renderModal({ showCloseButton: false });
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.getByText('Modal title')).toBeInTheDocument();
  });
});
