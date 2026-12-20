import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://jenny-s-signature-8uii.vercel.app/sitemap.xml',
    host: 'https://jenny-s-signature-8uii.vercel.app',
  };
}
