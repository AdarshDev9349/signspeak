import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Opt in to Turbopack so using a webpack config is allowed
  turbopack: {},

  // Exclude native modules from bundling (server-only use)
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = [
        ...(config.externals || []),
        'better-sqlite3',
        'bcryptjs',
      ];
    }
    return config;
  },
};

export default nextConfig;

