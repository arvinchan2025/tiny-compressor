import {
  toolRegistry,
  getIndexableTools,
  getSitemapPages,
  validateToolRegistry,
} from '@/config/tools';

describe('Tool registry (T2A.8 alignment)', () => {
  it('passes validateToolRegistry (no dupes, indexable ⇒ route-verified, locales present)', () => {
    const errors = validateToolRegistry();
    expect(errors).toEqual([]);
  });

  it('indexable tools are exactly the route-verified active ones', () => {
    const indexable = getIndexableTools();
    expect(indexable.length).toBeGreaterThan(0);

    for (const tool of indexable) {
      expect(tool.status).toBe('active');
      expect(tool.indexable).toBe(true);
      expect(tool.verification).toBe('route-verified');
    }
  });

  it('no tool is indexable while flagged needs-review (no over-promising to SEO)', () => {
    const offenders = toolRegistry.filter(
      (tool) => tool.indexable && tool.verification === 'needs-review',
    );
    expect(offenders).toEqual([]);
  });

  it('every tool has a unique id and path', () => {
    const ids = new Set(toolRegistry.map((t) => t.id));
    const paths = new Set(toolRegistry.map((t) => t.path));
    expect(ids.size).toBe(toolRegistry.length);
    expect(paths.size).toBe(toolRegistry.length);
  });

  it('sitemap (getSitemapPages) contains only indexable tools, no noindex mix-in (T6.4)', () => {
    const indexable = new Map(getIndexableTools().map((t) => [t.path, t]));
    const toolPages = getSitemapPages().filter((p) => !p.isStatic);

    expect(toolPages.length).toBeGreaterThan(0);

    // every non-static sitemap page must be an indexable tool
    for (const page of toolPages) {
      expect(indexable.has(page.path)).toBe(true);
    }

    // every indexable tool must appear in the sitemap exactly once
    for (const tool of getIndexableTools()) {
      const matches = toolPages.filter((p) => p.path === tool.path).length;
      expect(matches).toBe(1);
    }

    // no noindex/needs-review tool leaks into the sitemap
    const noindexPaths = toolRegistry
      .filter((t) => !t.indexable)
      .map((t) => t.path);
    for (const path of noindexPaths) {
      expect(toolPages.some((p) => p.path === path)).toBe(false);
    }
  });

  it('noindex static pages (/privacy, /terms) are excluded from the sitemap (Fix A)', () => {
    const sitemapPaths = getSitemapPages().map((p) => p.path);
    expect(sitemapPaths).not.toContain('/privacy');
    expect(sitemapPaths).not.toContain('/terms');
  });
});
