import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'standalone',
  
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // <-- allows all domains
      },
      {
        protocol: 'http',
        hostname: '**', // (optional) allows non-HTTPS images too
      },
    ],
  },
};

export default nextConfig;


