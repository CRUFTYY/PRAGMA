import type { Metadata } from 'next'
import { PreviewThemeProvider } from '@/components/preview-v2/theme-provider'

export const metadata: Metadata = {
    robots: { index: false, follow: false },
}

export default function DashmockLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <PreviewThemeProvider className="min-h-screen relative overflow-x-clip">
            {children}
        </PreviewThemeProvider>
    )
}
