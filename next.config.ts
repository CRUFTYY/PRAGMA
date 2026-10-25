import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Las páginas legales viven en /legal/<slug> (src/lib/legal/registry.ts).
  async redirects() {
    return [
      { source: '/privacy', destination: '/legal/privacidad', permanent: true },
      { source: '/terms', destination: '/legal/terminos', permanent: true },
      { source: '/cookies', destination: '/legal/cookies', permanent: true },
      { source: '/legal-notice', destination: '/legal/aviso', permanent: true },
    ];
  },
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
      '@number-flow/react',
    ],
  },
  async headers() {
    return [
      {
        source: '/((?!_next/static|_next/image|_next/webpack-hmr|favicon.ico).*)',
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
              // unsafe-inline requerido por SDK de MercadoPago (inyecta scripts inline)
              // unsafe-eval requerido por SDK de MercadoPago (usa Function constructor internamente)
              // cdnjs.cloudflare.com es requerido para cargar la librería legacy de three.js en shader-lines
              // googletagmanager.com / google-analytics.com requeridos por Google Tag Manager (layout.tsx)
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://cdnjs.cloudflare.com https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://ws.finnhub.io wss://ws.finnhub.io https://api.coingecko.com https://dolarapi.com https://api.exchangerate-api.com https://api.argentinadatos.com https://query1.finance.yahoo.com https://query2.finance.yahoo.com https://finnhub.io https://va.vercel-scripts.com https://api.mercadopago.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com",
              "frame-src 'self' https://*.mercadopago.com https://www.googletagmanager.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self' https://*.mercadopago.com",
              // Directivas nuevas — sin estas, el default-src se aplica con reglas menos estrictas
              "object-src 'none'",
              "worker-src 'self' blob:",
              "manifest-src 'self'",
              "media-src 'self'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
