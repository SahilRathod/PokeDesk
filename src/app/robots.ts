import type { MetadataRoute } from 'next';
import { origin } from './seo';
export default function robots(): MetadataRoute.Robots {
  if (!origin) return { rules: { userAgent: '*', disallow: '/' } };
  return { rules: { userAgent: '*', allow: '/' }, sitemap: origin + '/sitemap.xml' };
}
