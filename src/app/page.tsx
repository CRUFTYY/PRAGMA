import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import { getPublicPricingSettings } from '@/lib/pricing'
import { fetchLiveLandingMarket } from '@/lib/live-landing-market'
import LandingV2 from '@/components/preview-v2/landing-v2'
import Footer from '@/components/footer'

export const revalidate = 300

export const metadata: Metadata = {
    title: 'PRAGMA.investments — Gobernanza de Capital Sistémica para Inversores',
    description:
        'Consolidá tu patrimonio en cripto, CEDEARs, acciones y bonos en una sola plataforma. Simulá escenarios macro, auditá decisiones con inteligencia narrativa y gobernará tu capital.',
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: 'PRAGMA.investments — Gobernanza de Capital Sistémica',
        description:
            'Consolidá cripto, CEDEARs, acciones y bonos. Simulá escenarios macro, auditá cada decisión. La plataforma de gobernanza de capital para inversores serios.',
        url: '/',
        type: 'website',
    },
}

const softwareAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': 'https://pragma.investments/#software',
    name: 'PRAGMA.investments',
    applicationCategory: 'FinanceApplication',
    applicationSubCategory: 'Portfolio Management',
    operatingSystem: 'Web Browser',
    url: 'https://pragma.investments',
    description:
        'Plataforma de gobernanza de capital sistémica con inteligencia narrativa para inversores individuales. Consolidá cripto, CEDEARs, acciones y bonos, simulá escenarios macro y auditá cada decisión.',
    featureList: [
        'Consolidación de patrimonio multi-activo en tiempo real',
        'Simulador de escenarios macroeconómicos (Stress Testing)',
        'Bitácora de tesis de inversión con auditoría sistémica',
        'Calculadora de Maximum Drawdown y riesgo de portafolio',
        'Soporte para mercado argentino: CEDEARs, Bonos Soberanos, Dólar MEP, CCL, Blue',
        'Análisis de riesgo: Sharpe Ratio, Alpha, Beta, Volatilidad',
        'Exportación de reportes profesionales en PDF',
        'Alertas de precio por email',
        'Heat map de exposición por activo y sector',
        'Dividend calendar con flujos de caja proyectados',
    ],
    inLanguage: 'es-AR',
    offers: [
        {
            '@type': 'Offer',
            name: 'Plan Gratuito',
            price: '0',
            priceCurrency: 'USD',
            description: 'Acceso básico a gobernanza de capital',
        },
        {
            '@type': 'Offer',
            name: 'Plan PRO',
            description: 'Acceso completo a todas las funcionalidades avanzadas de PRAGMA.investments',
            url: 'https://pragma.investments/pricing',
        },
    ],
    publisher: {
        '@id': 'https://pragma.investments/#organization',
    },
}

export default async function HomePage() {
    const [supabase, pricing, liveMarket] = await Promise.all([
        createClient(),
        getPublicPricingSettings(),
        fetchLiveLandingMarket(),
    ])
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (user) {
        redirect('/dashboard')
    }

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
            />
            <LandingV2
                pricing={pricing}
                liveMarket={liveMarket}
                footer={<Footer />}
            />
        </>
    )
}
