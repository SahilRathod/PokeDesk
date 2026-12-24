import type { Metadata } from 'next';
import { publicOrigin } from '../domain/origin.ts';
export const origin = publicOrigin(process.env.POKEDESK_ORIGIN);
export function pageInfo(
  path: string,
  title: string,
  description: string,
  privatePage = false,
  portrait?: number,
): Metadata {
  const canonical = origin && !privatePage ? new URL(path, origin).href : undefined;
  return {
    title,
    description,
    ...(canonical
      ? {
          alternates: { canonical },
          openGraph: {
            title,
            description,
            siteName: 'PokeDesk',
            type: 'website',
            url: canonical,
            ...(portrait
              ? { images: [{ url: origin + '/art/poster-' + portrait, alt: title }] }
              : {}),
          },
        }
      : { robots: { index: false, follow: !privatePage } }),
  };
}
