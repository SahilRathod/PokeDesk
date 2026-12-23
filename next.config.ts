import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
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
