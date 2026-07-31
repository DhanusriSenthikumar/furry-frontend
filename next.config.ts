import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "bquileassets.blob.core.windows.net",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      
    ],
  },
};

export default nextConfig;
