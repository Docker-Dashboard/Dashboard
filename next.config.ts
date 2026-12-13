import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "http://127.0.0.1:3000", "localhost:3000"],
  output: "standalone",
  serverExternalPackages: ["skia-canvas"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    agentUpgrade: false,
  },
  agentRules: false,
  logging: {
    browserToTerminal: true,
  },
};

export default nextConfig;
