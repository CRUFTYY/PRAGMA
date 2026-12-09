import type { Metadata } from 'next'
import DashMockV2 from '@/components/preview-v2/dashmock-v2'
import Footer from '@/components/footer'

export const metadata: Metadata = {
    title: 'Demo interactiva — Dashboard Patrimonial',
    description:
        'Explorá la demo interactiva de PRAGMA con cartera mixta en USD y ARS MEP, bonos soberanos, bitácora de tesis y simulador macro sin registro.',
}

export default function PreviewV2DashMockPage() {
    return (
        <>
            <DashMockV2 />
            <div className="bg-[var(--pv2-bg)] border-t border-[var(--pv2-line)] pb-20 lg:pb-0">
                <Footer />
            </div>
        </>
    )
}
