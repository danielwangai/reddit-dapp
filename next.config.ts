import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    // ✅ Ignore TS build errors (will still work in dev)
    ignoreBuildErrors: true,
  },
  eslint: {
    // ✅ Ignore ESLint build errors
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
