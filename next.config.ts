import { createMDX } from 'fumadocs-mdx/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
const nextConfig: NextConfig = {
  ...(process.env.NEXT_DIST_DIR && { distDir: process.env.NEXT_DIST_DIR }),
  ...(process.env.DOCKER_BUILD === 'true' && { output: 'standalone' }),
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    return {
      // After robots.txt, before the [locale] dynamic page. The key file
      // must stay at the host root so IndexNow can authorize every URL.
      afterFiles: [
        {
          source: '/:key([A-Za-z0-9-]{8,128})\\.txt',
          destination: '/api/indexnow/key/:key',
        },
      ],
    };
  },
};
export default createMDX()(createNextIntlPlugin()(nextConfig));
