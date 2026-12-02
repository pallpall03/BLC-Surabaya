import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const backendUrl = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/+$/, '');

    return [
      {
        source: '/informasi',
        destination: '/?__informasi=index',
      },
      {
        source: '/informasi/pilih-tempat',
        destination: '/?__informasi=pilih-tempat',
      },
      {
        source: '/informasi/daftar',
        destination: '/?__informasi=daftar',
      },
      {
        source: '/informasi/:slug',
        destination: '/?__informasi=:slug',
      },
      {
        source: '/belajar',
        destination: '/?__informasi=belajar',
      },
      {
        source: '/lokasi',
        destination: '/?__lokasi=index',
      },
      {
        source: '/lokasi/detail/:id',
        destination: '/?__lokasi=detail&__lokasi_id=:id',
      },
      {
        source: '/artikel',
        destination: '/?__artikel=index',
      },
      {
        source: '/buku-tamu',
        destination: '/?__buku_tamu=index',
      },
      {
        source: '/kontak',
        destination: '/?__kontak=index',
      },
      {
        source: '/tim',
        destination: '/?__tim=index',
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
