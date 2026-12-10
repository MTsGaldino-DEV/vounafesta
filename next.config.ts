import type { NextConfig } from 'next';
import { formaturaPath, formaturaSlug } from './app/convite/[slug]/formatura-config';

const nextConfig: NextConfig = {
  // Friendly address for the graduation invitation; the id link keeps working.
  async rewrites() {
    return {
      beforeFiles: [
        { source: formaturaPath, destination: `/convite/${formaturaSlug}` },
        { source: `${formaturaPath}/:path*`, destination: `/convite/${formaturaSlug}/:path*` },
      ],
    };
  },
};

export default nextConfig;
