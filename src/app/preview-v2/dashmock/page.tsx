import type { Metadata } from 'next'
import DashMockV2 from '@/components/preview-v2/dashmock-v2'
import type { DemoStressMode } from '@/components/preview-v2/demo-stress-data'
import Footer from '@/components/footer'

export const metadata: Metadata = {
    title: 'Demo interactiva — Dashboard Patrimonial',
    description:
        'Explorá la demo interactiva de PRAGMA con cartera mixta en USD y ARS MEP, bonos soberanos, bitácora de tesis y simulador macro sin registro.',
}

interface PreviewV2DashMockPageProps {
    searchParams?: Promise<{ data?: string }>
}

export default async function PreviewV2DashMockPage({ searchParams }: PreviewV2DashMockPageProps) {
    let initialStressMode: DemoStressMode = 'demo'
    if (process.env.NODE_ENV !== 'production' && searchParams) {
        const sp = await searchParams
        const raw = sp?.data
        if (raw === 'worst' || raw === 'empty' || raw === 'one' || raw === 'huge') {
            initialStressMode = raw
        }
    }

    return (
        <>
            <DashMockV2 initialStressMode={initialStressMode} />
            <div className="bg-[var(--pv2-bg)] border-t border-[var(--pv2-line)] pb-20 lg:pb-0">
                <Footer />
            </div>
        </>
    )
}
