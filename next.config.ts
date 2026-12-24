import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  // Bake the public origin into static and on-demand pages alike.
  env: { POKEDESK_ORIGIN: process.env.POKEDESK_ORIGIN?.trim() ?? '' },
  ...(process.env.POKEDESK_STANDALONE === '1' ? { output: 'standalone' as const } : {}),
  devIndicators: false,
  images: {
    localPatterns: [
      { pathname: '/art/*', search: '' },
      { pathname: '/media/*/poster.png', search: '' },
    ],
    deviceSizes: [384, 640, 900, 1280],
    minimumCacheTTL: 86400,
    qualities: [82, 92],
  },
};
export default config;
