import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 writes its own AGENTS.md into the project root; that collides with
  // the lifecycle contract block, so the starter turns it off.
  agentRules: false,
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
