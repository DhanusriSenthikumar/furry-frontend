import type { NextConfig } from "next";

const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // The session lives in an httpOnly cookie. In production the frontend and the
  // API sit on different registrable domains (vercel.app vs up.railway.app), so
  // a cookie set by the API directly is third-party: SameSite=Lax withholds it
  // from every fetch, and Proxy can't read it to guard protected routes.
  // Proxying the API under this origin keeps the cookie first-party instead.
  async rewrites() {
    return [
      {
        source: "/api/backend/:path*",
        destination: `${API_ORIGIN}/:path*`,
      },
    ];
  },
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
