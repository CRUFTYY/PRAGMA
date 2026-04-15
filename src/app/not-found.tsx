import type { Metadata } from 'next'
import { NotFound } from '@/components/ui/not-found-2'

export const metadata: Metadata = {
    title: 'Página no encontrada — PRAGMA.investments',
    robots: { index: false, follow: false },
}

export default function NotFoundPage() {
    return <NotFound />
}
