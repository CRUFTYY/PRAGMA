import type { Metadata } from 'next'
import { IBM_Plex_Mono, Inter, Lora } from 'next/font/google'
import { PreviewThemeProvider } from '@/components/preview-v2/theme-provider'
import './preview-v2.css'

const editorialFont = Lora({
    subsets: ['latin'],
    weight: ['400', '500', '600'],
    style: ['normal'],
    display: 'swap',
    variable: '--font-pv2-editorial',
})

const sansFont = Inter({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    display: 'swap',
    variable: '--font-pv2-sans',
})

const monoFont = IBM_Plex_Mono({
    subsets: ['latin'],
    weight: ['400', '500', '600'],
    display: 'swap',
    variable: '--font-pv2-mono',
})

export const metadata: Metadata = {
    title: 'PRAGMA.investments — Gobernanza de Capital',
    description:
        'Consolidá CEDEARs, bonos soberanos, cripto y liquidez en USD o pesos. Escribí tu tesis antes de operar y auditá cada decisión sin conectar claves bancarias.',
    robots: { index: false, follow: false },
}

export default function PreviewV2Layout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PreviewThemeProvider
            className={`pv2-root ${editorialFont.variable} ${sansFont.variable} ${monoFont.variable} min-h-screen relative overflow-x-clip`}
        >
            {children}
        </PreviewThemeProvider>
    )
}
