import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import { Toaster } from 'sileo'
import 'sileo/styles.css'
import CookieBanner from '@/components/cookie-banner'
import { ConsentProvider } from '@/components/consent-context'
import { ConsentScripts } from '@/components/consent-scripts'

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
        <html lang="es" className="dark" suppressHydrationWarning>
            <head>
                <meta name="darkreader-lock" />
            </head>
            <body className={cn(inter.className, "min-h-screen antialiased bg-black text-white")} suppressHydrationWarning>
                <ConsentProvider>
                    {children}
                    <ConsentScripts />
                    <Toaster />
                    <CookieBanner />
                </ConsentProvider>
            </body>
        </html>
    )
}
