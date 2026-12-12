import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Playwright E2E uses a separate dist dir so it can run beside a local `next dev`.
  distDir: process.env.E2E_NEXT === "1" ? ".next-e2e" : ".next",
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
