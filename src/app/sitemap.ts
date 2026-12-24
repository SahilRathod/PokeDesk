import type { MetadataRoute } from 'next';
import { origin } from './seo';
import { publicPaths } from '@/domain/indexing';
export default function sitemap(): MetadataRoute.Sitemap {
  return origin ? publicPaths().map((path) => ({ url: origin + path })) : [];
}
