import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Transcript PDFs are public content linked from the Videos and Webinars pages.
      // The longer, more specific Allow rule wins over the /api/ Disallow for crawlers.
      allow: ['/', '/api/transcript/'],
      disallow: [
        '/api/',
        '/studio/',
        '/confirm-state',
        '/en/confirm-state',
        '/fr/confirm-state',
        '/ar/confirm-state',
        '/es/confirm-state',
      ],
    },
    sitemap: 'https://www.usalef.org/sitemap.xml',
  };
}

