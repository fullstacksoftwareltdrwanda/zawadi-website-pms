import { withPayload } from '@payloadcms/next/withPayload'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const isDev = process.env.NODE_ENV !== 'production'
const scriptEval = isDev ? " 'unsafe-eval'" : ''

const publicCsp = [
  "default-src 'self'",
  "img-src 'self' data: blob: https://tiles.openfreemap.org",
  "font-src 'self' data: https://tiles.openfreemap.org",
  "connect-src 'self' https://tiles.openfreemap.org",
  "worker-src 'self' blob:",
  'frame-src https://www.youtube-nocookie.com https://player.vimeo.com https://my.matterport.com',
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${scriptEval}`,
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const adminCsp = [
  "default-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  `script-src 'self' 'unsafe-inline'${scriptEval}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const baseSecurityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  ...(process.platform !== 'win32' || process.env.BUILD_STANDALONE === 'true'
    ? { output: 'standalone' }
    : {}),
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['@react-pdf/renderer', 'sharp', 'resend'],
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-accordion',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-dialog',
      'sonner',
      'react-hook-form',
      'next-intl',
    ],
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        ignored: [
          '**/.git/**',
          '**/.pnpm-store/**',
          '**/node_modules/**',
          '**/storage/**',
          '**/playwright-report/**',
          '**/test-results/**',
        ],
      }
    }
    return config
  },
  async headers() {
    return [
      {
        source: '/zawa/admin/:path*',
        headers: [
          ...baseSecurityHeaders,
          { key: 'Content-Security-Policy', value: adminCsp },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      {
        source: '/zawa/cms/:path*',
        headers: [
          ...baseSecurityHeaders,
          { key: 'Content-Security-Policy', value: adminCsp },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      {
        source: '/((?!zawa/admin|zawa/cms).*)',
        headers: [
          ...baseSecurityHeaders,
          { key: 'Content-Security-Policy', value: publicCsp },
        ],
      },
    ]
  },
}

export default withPayload(withNextIntl(nextConfig))
