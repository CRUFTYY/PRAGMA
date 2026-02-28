import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import { Toaster } from 'sonner'
import { Analytics } from "@vercel/analytics/react"

const inter = Inter({ subsets: ['latin'] })

export const viewport = {
    themeColor: '#000000',
    width: 'device-width',
    initialScale: 1,
}

export const metadata: Metadata = {
    title: {
        template: '%s | PRAGMA',
        default: 'PRAGMA - Gobernanza de Capital Sistémica',
    },
    description: 'Inteligencia narrativa sobre tu dinero. PRAGMA ofrece gobernanza de capital sistémica para una visión clara de tu patrimonio.',
    keywords: ['finanzas', 'gobernanza de capital', 'inteligencia narrativa', 'patrimonio', 'inversiones', 'PRAGMA'],
    authors: [{ name: 'Elías Mateo (Crufty)' }],
    creator: 'Elías Mateo (Crufty)',
    publisher: 'PRAGMA Capital',
    manifest: '/manifest.json',
    icons: {
        icon: '/logo.svg',
        apple: '/logo.svg',
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: 'black-translucent',
        title: 'Pragma',
    },
    openGraph: {
        type: 'website',
        locale: 'es_ES',
        url: 'https://pragma-capital.com',
        title: 'PRAGMA - Gobernanza de Capital',
        description: 'Inteligencia narrativa sobre tu dinero. PRAGMA ofrece gobernanza de capital sistémica para una visión clara de tu patrimonio.',
        siteName: 'PRAGMA',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'PRAGMA - Gobernanza de Capital',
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
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "Organization",
                            "name": "PRAGMA Capital",
                            "url": "https://pragma-capital.com",
                            "logo": "https://pragma-capital.com/logo.svg"
                        })
                    }}
                />
            </head>
            <body className={cn(inter.className, "min-h-screen antialiased bg-black text-white")} suppressHydrationWarning>
                {children}
                <Analytics />
                <Toaster theme="dark" richColors position="bottom-right" />
            </body>
        </html>
    )
}
