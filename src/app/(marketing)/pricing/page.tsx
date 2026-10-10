import PricingSection from '@/components/ui/pricing-section'
import { createClient } from '@/lib/supabase-server'
import { getPublicPricingSettings } from '@/lib/pricing'
import { fetchExchangeRates } from '@/lib/exchange'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Planes y Precios — PRAGMA.investments PRO',
    description: 'Gobernanza de capital para todos. Plan gratuito disponible. Plan PRO con simulador macro, stress testing, reportes PDF y análisis avanzado. Pagá en USD o cripto.',
    alternates: {
        canonical: '/pricing',
    },
    keywords: [
        'PRAGMA.investments precio', 'plan PRO inversiones', 'tracker portafolio premium',
        'software gestión patrimonial precio', 'suscripción fintech argentina',
    ],
    openGraph: {
        title: 'Planes y Precios — PRAGMA.investments',
        description: 'Plan gratuito + Plan PRO con todas las funcionalidades avanzadas de gobernanza de capital.',
        url: '/pricing',
    },
}

const pricingSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://pragma.investments/pricing',
    name: 'Planes y Precios — PRAGMA.investments',
    url: 'https://pragma.investments/pricing',
    description: 'Planes de suscripción de PRAGMA.investments: Plan Gratuito y Plan PRO con todas las funcionalidades de gobernanza de capital.',
    breadcrumb: {
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
            { '@type': 'ListItem', position: 2, name: 'Planes', item: 'https://pragma.investments/pricing' },
        ],
    },
}

const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'PRAGMA.investments PRO',
    description: 'Plataforma de gobernanza de capital sistémica con Simulador de Escenarios Macroeconómicos, Bitácora de Tesis, Stress Testing, métricas de riesgo avanzadas y reportes PDF.',
    url: 'https://pragma.investments/pricing',
    brand: {
        '@type': 'Brand',
        name: 'PRAGMA.investments',
    },
    offers: [
        {
            '@type': 'Offer',
            name: 'Plan Gratuito',
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: 'https://pragma.investments/pricing',
            description: 'Seguimiento de patrimonio, precios en tiempo real, hasta 10 activos.',
        },
        {
            '@type': 'Offer',
            name: 'Plan PRO — Mensual',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: 'https://pragma.investments/pricing',
            description: 'Todas las funcionalidades PRO: Simulador de Escenarios, Stress Testing, Bitácora de Tesis, reportes PDF ilimitados.',
        },
    ],
    aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '5',
        reviewCount: '1',
        bestRating: '5',
        worstRating: '1',
    },
}

export default async function PricingPage() {
    const [supabase, pricing, rates] = await Promise.all([
        createClient(),
        getPublicPricingSettings(),
        fetchExchangeRates().catch(() => null),
    ])
    const { data: { user } } = await supabase.auth.getUser()

    let isPro = false
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('is_pro')
            .eq('id', user.id)
            .single()
        isPro = profile?.is_pro ?? false
    }

    const criptoRate = rates?.cripto ?? null

    return (
        <div className="min-h-screen bg-app">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
            <PricingSection
                isLoggedIn={!!user}
                isPro={isPro}
                priceMonthlyUsd={pricing.priceMonthlyUsd}
                priceQuarterlyUsd={pricing.priceQuarterlyUsd}
                quarterlyDiscountPct={pricing.quarterlyDiscountPct}
                criptoRate={criptoRate}
                headingLevel="h1"
            />
        </div>
    )
}
