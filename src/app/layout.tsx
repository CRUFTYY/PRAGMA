import type { Metadata } from 'next'
import { IBM_Plex_Mono, Inter, Lora } from 'next/font/google'
import './globals.css'
import './preview-v2/preview-v2.css'
import { cn } from '@/lib/utils'
import Toaster from '@/components/toaster'
import 'sileo/styles.css'
import CookieBanner from '@/components/cookie-banner'
import ConsentScripts from '@/components/consent-scripts'
import Providers from '@/components/providers'
import ReferralTracker from '@/components/referral-tracker'

// Editorial display face: Lora · UI face: Inter · Data face: IBM Plex Mono.
const editorialFont = Lora({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal'], display: 'swap', variable: '--font-pv2-editorial' })
const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-pv2-sans' })
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600', '700'], display: 'swap', variable: '--font-pv2-mono' })

// Runs before first paint and sets <html data-perf="lite|full">.
// Lite when any strong signal holds: WebGL unavailable or software-rendered
// (hardware acceleration off → SwiftShader/llvmpipe), prefers-reduced-motion,
// Save-Data, or a weak device (≤2 cores or ≤2 GB). After load, a frame probe
// measures ~500 ms of rAF; a median frame >20 ms (>18 ms on ≤4 cores/≤4 GB)
// also switches to lite and is remembered for 7 days.
// localStorage 'pragma-perf' = 'lite'|'full' is the manual override (Settings → Efectos).
// window.__pragmaPerfAuto() recomputes the automatic verdict for the settings toggle.
const perfProbe = `(function(){var d=document.documentElement,w=window,n=navigator;function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(x){return null}}function hard(){try{var c=sessionStorage.getItem('pragma-perf-probe');if(c)return c==='lite'}catch(x){}var lite=false;try{var cv=document.createElement('canvas');var g=cv.getContext('webgl',{failIfMajorPerformanceCaveat:true})||cv.getContext('experimental-webgl',{failIfMajorPerformanceCaveat:true});if(!g){lite=true}else{var e=g.getExtension('WEBGL_debug_renderer_info');var r=e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(r))lite=true;var l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}}catch(x){lite=true}if((n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.deviceMemory&&n.deviceMemory<=2))lite=true;if(n.connection&&n.connection.saveData)lite=true;if(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches)lite=true;try{sessionStorage.setItem('pragma-perf-probe',lite?'lite':'full')}catch(x){}return lite}function frames(){var f=ls('pragma-perf-frames');if(!f)return null;var p=f.split(':');if(Date.now()-Number(p[1])>6048e5){ls('pragma-perf-frames',null);return null}return p[0]==='lite'}function auto(){return hard()||frames()===true}w.__pragmaPerfAuto=auto;var pref=ls('pragma-perf');var lite=pref==='lite'||pref==='full'?pref==='lite':auto();d.dataset.perf=lite?'lite':'full';if(lite||pref||frames()!==null)return;var weak=(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(n.deviceMemory&&n.deviceMemory<=4);w.addEventListener('load',function(){setTimeout(function(){var t=[],last=0;function tick(now){if(last)t.push(now-last);last=now;if(t.length<30&&document.visibilityState==='visible')requestAnimationFrame(tick);else done()}function done(){if(t.length<20)return;t.sort(function(a,b){return a-b});var med=t[t.length>>1];var slow=med>(weak?18:20);ls('pragma-perf-frames',(slow?'lite':'full')+':'+Date.now());if(slow&&!ls('pragma-perf')){d.dataset.perf='lite';w.dispatchEvent(new Event('pragma:perf-change'))}}requestAnimationFrame(tick)},1000)})})();`

export const viewport = {
    themeColor: '#080a09',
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
        <html lang="es" className={cn('dark', editorialFont.variable, sans.variable, mono.variable)} data-theme="dark" suppressHydrationWarning>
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
            </head>
            <body data-pv2-theme="dark" className="pv2-root min-h-[100dvh] font-sans antialiased bg-[var(--pv2-bg)] text-[var(--pv2-ink)]" suppressHydrationWarning>
                <Providers>
                    <ReferralTracker />
                    {children}
                    <CookieBanner />
                </Providers>
                <ConsentScripts />
                <Toaster />
            </body>
        </html>
    )
}
