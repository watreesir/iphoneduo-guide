import { createMDX } from 'fumadocs-mdx/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
const nextConfig: NextConfig = {
  ...(process.env.NEXT_DIST_DIR && { distDir: process.env.NEXT_DIST_DIR }),
  ...(process.env.DOCKER_BUILD === 'true' && { output: 'standalone' }),
  devIndicators: false,
  poweredByHeader: false,
  // The /experience app is loaded by the public site, which has another host.
  async headers() {
    const cors = { key: 'Access-Control-Allow-Origin', value: '*' };
    return [
      { source: '/experience-app/:file*', headers: [cors] },
      {
        source: '/experience-app/chunk-:hash.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};
export default createMDX()(createNextIntlPlugin()(nextConfig));
