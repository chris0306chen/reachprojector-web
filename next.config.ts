import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // outputFileTracingRoot: path.resolve(__dirname, '../../'),  // Uncomment and add 'import path from "path"' if needed
  /* config options here */
  allowedDevOrigins: ['*.dev.coze.site'],
  async redirects() {
    // Only legacy paths with a verified live destination. Keep the two M2 editions separate.
    const aliases = {
      'hisense-vidda-c5-master-4k': 'hisense-vidda-c5-master-4k-laser-projector',
      'DRAFT-MWLKHKHQ': 'vidda-big-eye-m2-pro-flagship-edition-4k-triple-laser-projector-1800-cvia-lumens-1-3-optical-zoom-360-gimbal',
      'VIDDA-M2-PRO': 'vidda-m2-pro-projector',
      'VIDDA-C5-ULTRA': 'vidda-c5-ultra-4k-rgb-laser-projector',
      '1': 'xgimi-x50-ultra-max-4k-laser-projector',
    };
    return [
      { source: '/home', destination: '/en', permanent: true },
      { source: '/shop', destination: '/en/products', permanent: true },
      ...Object.entries(aliases).flatMap(([sku, slug]) => [
        { source: `/products/${sku}`, destination: `/en/products/${slug}`, permanent: true },
        { source: `/:locale(en|zh|ru|es|ar)/products/${sku}`, destination: `/:locale/products/${slug}`, permanent: true },
      ]),
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
