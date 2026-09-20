import { createMDX } from 'fumadocs-mdx/next';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
const nextConfig: NextConfig = {
  trailingSlash: false,
  ...(process.env.NEXT_DIST_DIR && { distDir: process.env.NEXT_DIST_DIR }),
  ...(process.env.DOCKER_BUILD === 'true' && { output: 'standalone' }),
  devIndicators: false,
  poweredByHeader: false,
};
export default createMDX()(createNextIntlPlugin()(nextConfig));
