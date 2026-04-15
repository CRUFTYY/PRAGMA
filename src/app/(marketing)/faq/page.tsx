import { Metadata } from 'next'
import { FaqAccordion, FAQItem } from '@/components/faq-accordion'

export const metadata: Metadata = {
    title: 'Preguntas Frecuentes sobre PRAGMA.investments | FAQ',
    description: 'Respondemos tus dudas sobre gobernanza de capital, seguridad de datos financieros, integraciones con brokers, planes PRO y todas las funcionalidades de PRAGMA.investments.',
    alternates: {
        canonical: '/faq',
    },
    openGraph: {
        title: 'FAQ — PRAGMA.investments',
        description: 'Todo lo que necesitás saber sobre gobernanza de capital sistémica, seguridad, planes y funcionalidades.',
        url: '/faq',
    },
}

const faqs: FAQItem[] = [
    {
        question: '¿Qué es PRAGMA.investments?',
        answer: 'PRAGMA.investments es una plataforma de "Gobernanza de Capital Sistémica". Utilizamos inteligencia narrativa combinada con análisis de datos para ofrecerte una visión profunda e interconectada de tu patrimonio e inversiones.',
    },
    {
        question: '¿Es mi información financiera privada?',
        answer: 'Sí, absolutamente. La arquitectura de PRAGMA.investments cuenta con métodos de encriptación y utilizamos la infraestructura segura de Supabase para mantener tu información protegida con políticas estrictas de seguridad.',
    },
    {
        question: '¿PRAGMA.investments realiza inversiones por mí?',
        answer: 'No. PRAGMA.investments es una herramienta de análisis, simulación y visualización de datos. No actuamos como un broker ni como asesores financieros, por lo que las decisiones finales de inversión recaen siempre sobre vos.',
    },
    {
        question: '¿Cómo funciona el "Coherence Radar"?',
        answer: 'El Coherence Radar es un sistema propietario de métricas que evalúa qué tan alineada está tu cartera actual con diferentes estrategias narrativas mundiales (ej. adopción cripto, innovación tecnológica, refugio de valor).',
    },
    {
        question: '¿Es gratis usar PRAGMA.investments?',
        answer: 'Sí. PRAGMA.investments tiene un plan gratuito permanente con seguimiento de patrimonio y precios en tiempo real. El Plan PRO desbloquea el Simulador de Escenarios, Stress Testing, Bitácora de Tesis y reportes PDF. Podés ver todos los detalles en la <a href="/pricing">página de precios</a>.',
    },
    {
        question: '¿Cómo se vinculan mis cuentas?',
        answer: 'En PRAGMA.investments podés añadir tus activos manualmente, lo que te otorga control total para definir tu tesis de inversión. En el futuro, agregaremos integraciones seguras de solo lectura para automatizar la sincronización de balances.',
    },
    {
        question: '¿Puedo exportar mi data?',
        answer: 'Sí. Próximamente habilitaremos la opción para que en cualquier momento puedas descargar todos los reportes, narrativas y simulaciones en formato compatible desde tu panel de auditoría.',
    },
    {
        question: '¿Qué significa "gobernanza de capital sistémica"?',
        answer: 'Significa dejar de ver tu dinero como montos aislados y empezar a entenderlo como un sistema interconectado, donde cada activo y cada decisión tiene un propósito claro en tu historia financiera general. Leé más en nuestro artículo <a href="/blog/por-que-inversores-pierden-sin-gobernanza">Por qué el 90% de los inversores pierde sin gobernanza</a>.',
    },
]

const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
        },
    })),
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'FAQ', item: 'https://pragma.investments/faq' },
    ],
}

export default function FAQPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-purple-500/30">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Preguntas Frecuentes</h1>
                    <p className="text-zinc-400 text-lg">Todo lo que necesitás saber sobre PRAGMA.investments y la inteligencia narrativa.</p>
                </div>

                <FaqAccordion faqs={faqs} />
            </div>
        </div>
    )
}
