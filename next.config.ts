import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // All images are served from the local public/ directory.
    // No remote domains needed.
    localPatterns: [
      { pathname: '/assets/images/hair-styles/**', search: '?v=2' },
      { pathname: '/assets/images/face-shapes/**' },
      { pathname: '/assets/logo.jpeg' },
    ],
    formats: ['image/webp'],
  },
};

export default nextConfig;
