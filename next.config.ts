import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Optimize images for better Core Web Vitals
  images: {
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 31536000, // 1 year
  },

  // Add compression and static optimization
  compress: true,

  // Enable strict mode for better development
  reactStrictMode: true,

  // Optimization for better SEO performance
  poweredByHeader: false,

  // Headers for better SEO and security
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'same-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      // Sounds and images in /public keep the same file name when they change,
      // so cache them for a day and refresh in the background, not forever.
      // Pages are left to Next.js, which already sends the right headers
      // (they used to be cached for a year, so visitors could miss updates).
      {
        source: '/:dir(sounds|img)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },

  // Redirects for SEO (handle common misspellings)
  async redirects() {
    return [
      {
        source: '/pomodoro',
        destination: '/',
        permanent: true,
      },
      {
        source: '/timer',
        destination: '/',
        permanent: true,
      },
      {
        source: '/productivity',
        destination: '/',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
