import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Frontend-only. `next build` emits a deployable static ./out directory.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
