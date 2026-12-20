import type { NextConfig } from 'next';

const serverUrl = process.env.SERVER_URL;

const nextConfig: NextConfig = {
  outputFileTracingRoot: process.cwd(),
  async rewrites() {
    if (!serverUrl) {
      throw new Error('SERVER_URL must be set to the deployed GreenBasket server URL.');
    }

    return [
      {
        source: '/api/:path*',
        destination: `${serverUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
