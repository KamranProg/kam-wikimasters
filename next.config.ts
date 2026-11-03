import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Old custom auth routes now live under AuthView's /auth/[path].
  async redirects() {
    return [
      { source: "/signin", destination: "/auth/sign-in", permanent: true },
      { source: "/signup", destination: "/auth/sign-up", permanent: true },
    ];
  },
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
