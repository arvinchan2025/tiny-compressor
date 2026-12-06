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
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: 'PerplexityBot',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: 'ClaudeBot',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: 'Google-Extended',
        allow: '/',
        disallow: ['/admin/', '/api/'],
      },
      {
        userAgent: [
          'ChatGPT-User',
          'Claude-SearchBot',
          'Claude-User',
          'Applebot-Extended',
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
    ],
    sitemap: sitemapUrl,
  };
}
