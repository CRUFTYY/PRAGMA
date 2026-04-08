import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Packages that should NOT be bundled by Turbopack — let Node.js require() them natively.
  // Critical for CJS-only or Node.js-native packages: prevents Turbopack from wasting time
  // trying to transform/bundle them, which is the #1 cause of slow local compilation.
  serverExternalPackages: [
    'yahoo-finance2',
    '@prisma/client',
    'prisma',
    'nodemailer',
    'xml2js',
    'adm-zip',
    'exceljs',
    'xlsx-populate',
    'officegen',
    'mercadopago',
  ],
  experimental: {
    // Tell Turbopack to only import the specific named exports used from each package
    // instead of the whole barrel. Critical for large icon/component libraries.
    optimizePackageImports: [
      'lucide-react',
      'recharts',
      'framer-motion',
      'date-fns',
      '@radix-ui/react-dialog',
      '@radix-ui/react-select',
      '@radix-ui/react-popover',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-avatar',
      '@radix-ui/react-label',
      '@radix-ui/react-slot',
      'gsap',
      '@gsap/react',
      'sonner',
      'sileo',
      'cmdk',
      'papaparse',
    ],
  },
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
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://cdnjs.cloudflare.com https://sdk.mercadopago.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https: http: https://www.mercadopago.com",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://ws.finnhub.io wss://ws.finnhub.io https://api.coingecko.com https://dolarapi.com https://api.exchangerate-api.com https://api.argentinadatos.com https://query1.finance.yahoo.com https://query2.finance.yahoo.com https://finnhub.io https://va.vercel-scripts.com https://api.mercadopago.com",
              "frame-src 'self' https://*.mercadopago.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
