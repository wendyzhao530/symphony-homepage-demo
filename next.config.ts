import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin workspace root so local builds don’t pick up a parent package-lock
  turbopack: { root: process.cwd() },
};

export default nextConfig;
