import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { cn } from '@/lib/utils'
import Footer from '@/components/footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'PRAGMA',
    description: 'Gobernanza de capital sistémica. Inteligencia narrativa sobre tu dinero.',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="es" className="dark">
            <body className={cn(inter.className, "min-h-screen antialiased bg-background flex flex-col")}>
                <div className="flex-grow">
                    {children}
                </div>
                <Footer />
            </body>
        </html>
    )
}
