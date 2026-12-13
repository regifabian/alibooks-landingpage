import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sembunyikan logo Next.js di pojok layar saat npm run dev. Error tetap ditampilkan.
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
