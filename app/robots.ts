import type { MetadataRoute } from 'next';
import { cleanSiteUrl } from '@/lib/seo/seo-url';

export default function robots(): MetadataRoute.Robots {
  const sitemapUrl = `${cleanSiteUrl()}/sitemap.xml`;

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: [
          'OAI-SearchBot',
          'ChatGPT-User',
          'Claude-SearchBot',
          'Claude-User',
          'PerplexityBot',
          'Applebot-Extended',
          'Google-Extended',
          'Bytespider',
          'Cohere-AI',
          'YouBot',
          'DuckDuckBot',
          'Amazonbot',
          'meta-externalagent',
        ],
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        // Web/search crawlers that may train on site content without explicit
        // GEO value are disallowed. GPTBot and ClaudeBot are OpenAI/Anthropic
        // training crawlers; we opt them out while still allowing the search
        // oriented agents (OAI-SearchBot, Claude-SearchBot, etc.) above.
        userAgent: ['GPTBot', 'ClaudeBot'],
        disallow: '/',
      },
    ],
    sitemap: sitemapUrl,
  };
}
