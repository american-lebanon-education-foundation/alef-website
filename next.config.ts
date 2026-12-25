import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  compress: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com', 
      },
    ],
  },
  async redirects() {
    return [
      // Temporary so the short address can change later without a cached permanent redirect.
      { source: '/about', destination: '/alef-profile', permanent: false },
      { source: '/:locale(en|ar|es|fr|pt)/about', destination: '/:locale/alef-profile', permanent: false },
      // Old duplicate route. Consolidate on /fallen-martyrs with a permanent redirect.
      { source: '/assassinated-leaders', destination: '/fallen-martyrs', permanent: true },
      { source: '/:locale(ar|es|fr|pt)/assassinated-leaders', destination: '/:locale/fallen-martyrs', permanent: true },
      // Earlier slug of this article, still linked externally.
      {
        source: '/blogs-and-articles/the-economics-of-human-security-why-lebanons-recovery-must-begin-with-its-people',
        destination: '/blogs-and-articles/the-economics-of-human-security-why-lebanon-s-recovery-must-begin-with-its-people',
        permanent: true,
      },
      {
        source: '/:locale(ar|es|fr|pt)/blogs-and-articles/the-economics-of-human-security-why-lebanons-recovery-must-begin-with-its-people',
        destination: '/:locale/blogs-and-articles/the-economics-of-human-security-why-lebanon-s-recovery-must-begin-with-its-people',
        permanent: true,
      },
      // Malformed links that repeated the domain inside the path.
      { source: '/usalef.org/:path*', destination: '/:path*', permanent: true },
      // Old Privacy Policy filename. The file on disk is privacyPolicy.pdf.
      { source: '/footerDocuments/Privacy_Policy.pdf', destination: '/footerDocuments/privacyPolicy.pdf', permanent: true },
      { source: '/:locale(en|ar|es|fr|pt)/footerDocuments/Privacy_Policy.pdf', destination: '/footerDocuments/privacyPolicy.pdf', permanent: true },
      // Static documents never have a locale prefix. Old locale prefixed links returned 404.
      { source: '/:locale(ar|es|fr|pt)/:dir(about|footerDocuments)/:file*', destination: '/:dir/:file*', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Cache all static public assets by subdirectory
        source: '/(home|houseOfCards|houseOfCorruption|research|congressionalAdvocasy|fallenPatriots|ourSponsors|events|about|footerDocuments)/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Keep framing blocked on every route except the dedicated embed frames.
        source: '/((?!embed(?:/|$)|(?:en|ar|es|fr|pt)/embed(?:/|$)).*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
        ],
      },
      {
        source: '/embed/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
        ],
      },
      {
        source: '/:locale(en|ar|es|fr|pt)/embed/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);