import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import { Toaster } from 'sileo'
import 'sileo/styles.css'
import { Analytics } from "@vercel/analytics/react"
import Script from 'next/script'
import CookieBanner from '@/components/cookie-banner'
import Providers from '@/components/providers'
import ReferralTracker from '@/components/referral-tracker'

const inter = Inter({ subsets: ['latin'], display: 'swap' })

export const viewport = {
    themeColor: '#000000',
    width: 'device-width',
    initialScale: 1,
}

export const metadata: Metadata = {
    metadataBase: new URL('https://pragma.investments'),
    title: {
        template: '%s | PRAGMA.investments',
        default: 'PRAGMA.investments — Gobernanza de Capital Sistémica para Inversores',
    },
    description: 'Consolidá tu patrimonio en cripto, CEDEARs, acciones y bonos. Simulá escenarios macro, auditá cada decisión con inteligencia narrativa y gobernará tu capital de forma sistémica.',
    keywords: [
        'gobernanza de capital', 'tracker de portafolio', 'gestión patrimonial',
        'inversiones argentina', 'fintech argentina', 'portfolio tracker argentina',
        'simulador de inversiones', 'riesgo financiero', 'dolar mep', 'dolar ccl',
        'dolar blue', 'CEDEAR', 'criptomonedas argentina', 'inteligencia narrativa',
        'PRAGMA investments', 'auditoría de portafolio', 'bitácora de tesis',
        'sharpe ratio', 'maximum drawdown', 'stress testing portafolio',
        'alternativa a delta app', 'tracker cripto argentina', 'gestor de inversiones',
        'calculadora riesgo portafolio', 'simulador escenarios macro',
    ],
    authors: [{ name: 'Elías Mateo', url: 'https://pragma.investments' }],
    creator: 'Elías Mateo',
    publisher: 'PRAGMA.investments',
    manifest: '/manifest.json',
    icons: {
        icon: '/logo.svg',
        apple: '/logo.svg',
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: 'black-translucent',
        title: 'PRAGMA.investments',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    openGraph: {
        type: 'website',
        locale: 'es_AR',
        url: 'https://pragma.investments',
        title: 'PRAGMA.investments — Gobernanza de Capital Sistémica',
        description: 'Consolidá cripto, CEDEARs, acciones y bonos. Simulá escenarios macro, auditá decisiones y gobernará tu capital con inteligencia narrativa.',
        siteName: 'PRAGMA.investments',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'PRAGMA.investments — Gobernanza de Capital Sistémica',
        description: 'Consolidá cripto, CEDEARs, acciones y bonos. Simulá escenarios macro, auditá decisiones con inteligencia narrativa.',
        creator: '@cruftyy',
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="es" className="dark" data-theme="dark" suppressHydrationWarning>
            <head>
                <meta name="darkreader-lock" />
                <meta name="color-scheme" content="dark" />
                {/* Resource hints — reduce connection latency for critical third-party origins */}
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link rel="dns-prefetch" href="https://va.vercel-scripts.com" />
                <link rel="dns-prefetch" href="https://ws.finnhub.io" />
                <link rel="dns-prefetch" href="https://query1.finance.yahoo.com" />
                {/* Global Schema.org — WebSite + Organization */}
                <script
                    id="schema-global"
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@graph': [
                                {
                                    '@type': 'WebSite',
                                    '@id': 'https://pragma.investments/#website',
                                    url: 'https://pragma.investments',
                                    name: 'PRAGMA.investments',
                                    description: 'Gobernanza de Capital Sistémica para inversores individuales.',
                                    inLanguage: 'es-AR',
                                    potentialAction: {
                                        '@type': 'SearchAction',
                                        target: {
                                            '@type': 'EntryPoint',
                                            urlTemplate: 'https://pragma.investments/blog?q={search_term_string}',
                                        },
                                        'query-input': 'required name=search_term_string',
                                    },
                                },
                                {
                                    '@type': 'Organization',
                                    '@id': 'https://pragma.investments/#organization',
                                    name: 'PRAGMA.investments',
                                    url: 'https://pragma.investments',
                                    logo: {
                                        '@type': 'ImageObject',
                                        '@id': 'https://pragma.investments/#logo',
                                        url: 'https://pragma.investments/logo.png',
                                        contentUrl: 'https://pragma.investments/logo.png',
                                        width: 512,
                                        height: 512,
                                        caption: 'PRAGMA.investments',
                                    },
                                    image: { '@id': 'https://pragma.investments/#logo' },
                                    sameAs: [''],
                                    contactPoint: {
                                        '@type': 'ContactPoint',
                                        contactType: 'customer support',
                                        url: 'https://pragma.investments/contact',
                                        availableLanguage: ['Spanish', 'es-AR'],
                                    },
                                },
                            ],
                        }),
                    }}
                />
                {/* Google Tag Manager */}
                <Script
                    id="gtm-script"
                    strategy="afterInteractive"
                    dangerouslySetInnerHTML={{
                        __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-T5HJCDT5');`,
                    }}
                />
            </head>
            <body className={cn(inter.className, "min-h-[100dvh] antialiased bg-black text-white")} suppressHydrationWarning>
                {/* Google Tag Manager (noscript) */}
                <noscript>
                    <iframe
                        src="https://www.googletagmanager.com/ns.html?id=GTM-T5HJCDT5"
                        height="0"
                        width="0"
                        style={{ display: 'none', visibility: 'hidden' }}
                    />
                </noscript>
                <Providers>
                    <ReferralTracker />
                    {children}
                </Providers>
                {process.env.NODE_ENV === 'production' && <Analytics />}
                <Toaster theme="dark" options={{ fill: "#0A0A0B" }} />
                <Script
                    src="https://sdk.mercadopago.com/js/v2"
                    strategy="lazyOnload"
                />
                <CookieBanner />
            </body>
        </html>
    )
}
