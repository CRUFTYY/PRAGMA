import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalDocument } from '@/components/legal/legal-document'
import { LEGAL_DOCS, SITE_NAME, getLegalDoc } from '@/lib/legal/registry'

export const dynamicParams = false

export function generateStaticParams() {
    return LEGAL_DOCS.map((d) => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const doc = getLegalDoc((await params).slug)
    if (!doc) return {}
    return {
        // absolute: evita el sufijo del template del layout raíz.
        title: { absolute: `${doc.title} - ${SITE_NAME}` },
        description: doc.description,
        alternates: { canonical: `/legal/${doc.slug}` },
    }
}

export default async function LegalDocPage({ params }: { params: Promise<{ slug: string }> }) {
    const doc = getLegalDoc((await params).slug)
    if (!doc) notFound()
    return <LegalDocument doc={doc} />
}
