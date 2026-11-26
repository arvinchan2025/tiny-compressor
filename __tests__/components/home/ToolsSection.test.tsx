/**
 * ToolsSection tests (D3-2).
 *
 * Verifies the below-the-fold tool directory now renders Compress / Convert /
 * Resize / Optimize, and that the Optimize placeholder is explicitly
 * UNAVAILABLE and NON-INTERACTIVE: it must NOT be an `<a href>`, must NOT link
 * or route anywhere (in particular not to `/compressor/optimize`), and must
 * render its CTA as a disabled/non-interactive element.
 */

import { render, screen, within } from '@testing-library/react';

import ToolsSection from '@/components/home/ToolsSection';

/** Minimal translator: `t` returns the key, `getTranslation` returns [] so
    feature chips render as empty (no `.map` crash). */
const translator = {
  t: (key: string) => key,
  getTranslation: () => [],
};

describe('ToolsSection', () => {
  it('renders a Resize card linking to /compressor/resize', () => {
    render(<ToolsSection locale="en" translator={translator} />);

    const resizeCard = screen
      .getByText('toolCategories.resize.title')
      .closest('.group') as HTMLElement;
    expect(resizeCard).not.toBeNull();

    const link = within(resizeCard).getByRole('link');
    expect(link).toHaveAttribute('href', '/compressor/resize');
  });

  it('renders the Optimize placeholder as non-interactive (no anchor)', () => {
    render(<ToolsSection locale="en" translator={translator} />);

    const optimizeCard = screen
      .getByText('toolCategories.optimize.title')
      .closest('.group') as HTMLElement;
    expect(optimizeCard).not.toBeNull();

    // The Optimize card must contain NO anchor/link at all.
    expect(within(optimizeCard).queryByRole('link')).not.toBeInTheDocument();

    // Its CTA is a disabled, non-interactive element (not an <a href>).
    const cta = within(optimizeCard).getByText(
      'toolCategories.optimize.buttonText'
    );
    expect(cta.closest('div')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not link anywhere to /compressor/optimize', () => {
    render(<ToolsSection locale="en" translator={translator} />);

    const hrefs = screen
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'));
    expect(hrefs).not.toContain('/compressor/optimize');
  });

  it('keeps the existing interactive cards linking to their routes', () => {
    render(<ToolsSection locale="en" translator={translator} />);

    const hrefs = screen
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'));
    expect(hrefs).toContain('/compressor');
    expect(hrefs).toContain('/converter');
    expect(hrefs).toContain('/compressor/compress-pdf');
    expect(hrefs).toContain('/compressor/compress-video');
  });
});
