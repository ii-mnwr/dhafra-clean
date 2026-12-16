import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep the dev badge out of screenshots and phone tests.
  devIndicators: false,
};

export default nextConfig;
