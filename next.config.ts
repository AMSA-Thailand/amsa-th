import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root. Without this, Next.js picks up the stray
  // ~/pnpm-lock.yaml, treats the whole home folder as the workspace,
  // and the dev server hangs (blank/black page).
  turbopack: {
    root: __dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
    ],
  },
};

export default nextConfig;
