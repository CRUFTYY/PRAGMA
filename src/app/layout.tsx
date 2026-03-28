import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import { Toaster } from 'sileo'
import 'sileo/styles.css'
import { Analytics } from "@vercel/analytics/react"
import Script from 'next/script'
import CookieBanner from '@/components/cookie-banner'

const inter = Inter({ subsets: ['latin'] })

export const viewport = {
    themeColor: '#000000',
    width: 'device-width',
    initialScale: 1,
}

export const metadata: Metadata = {
    title: {
        template: '%s | PRAGMA.investments',
        default: 'PRAGMA.investments - Gobernanza de Capital Sistémica',
    },
    description: 'Inteligencia narrativa sobre tu dinero. PRAGMA.investments ofrece gobernanza de capital sistémica para una visión clara de tu patrimonio.',
    keywords: ['finanzas', 'gobernanza de capital', 'inteligencia narrativa', 'patrimonio', 'inversiones', 'PRAGMA.investments'],
    authors: [{ name: 'Elías Mateo (Crufty)' }],
    creator: 'Elías Mateo (Crufty)',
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
    openGraph: {
        type: 'website',
        locale: 'es_ES',
        url: 'https://pragma.investments',
        title: 'PRAGMA.investments - Gobernanza de Capital',
        description: 'Inteligencia narrativa sobre tu dinero. PRAGMA.investments ofrece gobernanza de capital sistémica para una visión clara de tu patrimonio.',
        siteName: 'PRAGMA.investments',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'PRAGMA.investments - Gobernanza de Capital',
        description: 'Inteligencia narrativa sobre tu dinero y gobernanza de capital sistémica.',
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
            </head>
            <body className={cn(inter.className, "min-h-screen antialiased bg-black text-white")} suppressHydrationWarning>
                {children}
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
