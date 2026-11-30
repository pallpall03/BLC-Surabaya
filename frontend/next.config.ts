import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, '');

    return [
      {
        source: '/informasi/pilih-tempat',
        destination: '/?__informasi=pilih-tempat',
      },
      {
        source: '/informasi/daftar',
        destination: '/?__informasi=daftar',
      },
      {
        source: '/api/v1/:path*',
        destination: `${backendUrl}/api/v1/:path*`,
      },
      {
        source: '/storage/:path*',
        destination: `${backendUrl}/storage/:path*`,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
