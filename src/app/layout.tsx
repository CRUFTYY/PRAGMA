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
    maximumScale: 1,
    userScalable: false, // Prevent conversion funnels from being zoomed out
}

export const metadata: Metadata = {
    title: 'PRAGMA',
    description: 'Gobernanza de capital sistémica. Inteligencia narrativa sobre tu dinero.',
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
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="es" className="dark" suppressHydrationWarning>
            <body className={cn(inter.className, "min-h-screen antialiased bg-black text-white")} suppressHydrationWarning>
                {children}
                <Analytics />
                <Toaster theme="dark" richColors position="bottom-right" />
            </body>
        </html>
    )
}
