import type { Metadata } from 'next'
import { Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import { Toaster } from 'sileo'
import 'sileo/styles.css'
import { Analytics } from "@vercel/analytics/react"
import Script from 'next/script'
import CookieBanner from '@/components/cookie-banner'
import Providers from '@/components/providers'
import ReferralTracker from '@/components/referral-tracker'

// UI/text face: Hanken Grotesk (100–900, tabular figures) — replaces Inter.
// Data face: IBM Plex Mono for figures, tickers and measurements.
const sans = Hanken_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--font-hanken' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-plex-mono' })

// Runs before first paint. Detects rendering without a real GPU (hardware
// acceleration disabled, software WebGL, Save-Data, very low core count) and
// marks <html> with .perf-lite so CSS/JS swap heavy effects for cheap ones.
// Result is cached per session; localStorage 'pragma-perf' = 'lite'|'full' forces a mode.
const perfProbe = `(function(){var d=document.documentElement;try{var f=localStorage.getItem('pragma-perf');var c=sessionStorage.getItem('pragma-perf-probe');var lite;if(f==='lite'||f==='full'){lite=f==='lite'}else if(c){lite=c==='lite'}else{lite=false;var cv=document.createElement('canvas');var g=cv.getContext('webgl',{failIfMajorPerformanceCaveat:true})||cv.getContext('experimental-webgl',{failIfMajorPerformanceCaveat:true});if(!g){lite=true}else{var e=g.getExtension('WEBGL_debug_renderer_info');var r=e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(r))lite=true;var l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}var n=navigator;if(n.hardwareConcurrency&&n.hardwareConcurrency<=2)lite=true;if(n.connection&&n.connection.saveData)lite=true;sessionStorage.setItem('pragma-perf-probe',lite?'lite':'full')}if(lite)d.classList.add('perf-lite')}catch(x){}})();`

export const viewport = {
    themeColor: '#050505',
    width: 'device-width',
    initialScale: 1,
    // Lets content extend under the notch/home indicator; layout pads with env(safe-area-inset-*)
    viewportFit: 'cover',
    colorScheme: 'dark',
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
        <html lang="es" className={cn('dark', sans.variable, mono.variable)} data-theme="dark" suppressHydrationWarning>
            <head>
                <script id="perf-probe" dangerouslySetInnerHTML={{ __html: perfProbe }} />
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
            <body className="min-h-[100dvh] font-sans antialiased bg-app text-white" suppressHydrationWarning>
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
