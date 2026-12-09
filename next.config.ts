import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Keep old bookmarks working without serving a local Race Results page.
  async redirects() {
    return [{
      source: "/race-results",
      destination: "https://racer.fairviewoklibrary.org/results",
      permanent: false,
    }];
  },
};

export default nextConfig;
