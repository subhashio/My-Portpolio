import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The old site had a page per project, and Google still lists them. Send visitors home instead of to a 404.
  redirects() {
    return [{ source: "/projects/:slug*", destination: "/", permanent: true }];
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
