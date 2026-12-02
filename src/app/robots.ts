import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/dashboard/', '/profile/', '/test/', '/api/'],
    },
    sitemap: 'https://examforge.com/sitemap.xml',
  };
}
