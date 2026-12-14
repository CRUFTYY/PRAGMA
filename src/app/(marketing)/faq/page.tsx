import { Metadata } from 'next'
import Link from 'next/link'
import { FaqAccordion, FAQItem } from '@/components/faq-accordion'

export const metadata: Metadata = {
    title: 'Preguntas Frecuentes sobre PRAGMA.investments | FAQ',
    description:
        'Respondemos tus dudas sobre gobernanza de capital, seguridad de datos financieros, integraciones con brokers, planes PRO y todas las funcionalidades de PRAGMA.investments.',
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
        answer: 'PRAGMA.investments es un sistema de Gobernanza de Capital pensado para el inversor individual. Consolida CEDEARs, bonos soberanos argentinos, acciones, cripto y liquidez en USD y ARS, y te exige documentar cada tesis para auditar después si decidiste con método o por impulso.',
    },
    {
        question: '¿Es privada y segura mi información financiera?',
        answer: 'Sí. PRAGMA nunca pide claves de homebanking ni acceso a tus brokers. Tus datos se almacenan con Row-Level Security (RLS) por usuario en PostgreSQL sobre Supabase, y podés activar el Modo Privacidad (Alt+P) en cualquier momento para ocultar saldos en pantalla.',
    },
    {
        question: '¿PRAGMA.investments ejecuta operaciones o asesora inversiones?',
        answer: 'No. PRAGMA es una herramienta de consolidación, cálculo cuantitativo, simulación macro y auditoría personal. No operamos como broker ni brindamos asesoramiento financiero; cada decisión recae exclusivamente sobre vos.',
    },
    {
        question: '¿Cómo funciona el Radar de Salud Patrimonial?',
        answer: 'Evalúa cinco dimensiones clave de tu cartera real —Liquidez, Diversificación, Control de Riesgo, Motor de Crecimiento y Rentabilidad— y señala en verde, ámbar o rojo dónde tenés cuellos de botella o exceso de concentración.',
    },
    {
        question: '¿Puedo usar PRAGMA gratis y cancelar PRO cuando quiera?',
        answer: 'Sí. Existe un plan gratuito permanente con seguimiento de patrimonio, cotizaciones en vivo y hasta 10 activos. El Plan PRO se gestiona en pesos vía Mercado Pago y podés cancelar la renovación automática en un clic desde <a href="/dashboard/settings">Configuración</a> sin penalidades. Ver detalle en <a href="/pricing">Planes y Precios</a>.',
    },
    {
        question: '¿Cómo cargo mis operaciones desde brokers o exchanges?',
        answer: 'Podés registrar operaciones manualmente con su tesis asociada o importar archivos CSV/JSON desde IOL, Balanz, PPI o respaldos de PRAGMA, con detección automática de duplicados antes de guardar.',
    },
    {
        question: '¿Puedo exportar todo mi historial?',
        answer: 'Sí, tus datos son tuyos. Desde Configuración o la barra superior podés descargar tu historial en CSV, respaldo completo en JSON, reporte PDF del patrimonio y planilla Excel (.xlsx) del módulo Diagnóstico.',
    },
    {
        question: '¿Qué significa "gobernanza de capital sistémica"?',
        answer: 'Significa dejar de mirar cada activo como una apuesta aislada y pasar a gestionar tu patrimonio como un sistema auditable con reglas de riesgo, tesis escritas y escenarios de estrés. Leé más en <a href="/blog/por-que-inversores-pierden-sin-gobernanza">Por qué el 90% de los inversores pierde sin gobernanza</a>.',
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
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] pt-28 pb-24 px-5 sm:px-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Columna editorial izquierda */}
                <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
                    <div className="space-y-3">
                        <h1 className="pv2-editorial text-4xl text-[var(--pv2-ink-strong)] tracking-[-0.025em] leading-[1.08]">
                            Preguntas Frecuentes
                        </h1>
                        <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                            Respuestas directas sobre seguridad sin custodia, cálculo con precisión decimal, exportación de datos y suscripción PRO.
                        </p>
                    </div>

                    <div className="pv2-dash-panel p-5 space-y-3 text-xs">
                        <p className="font-semibold text-[var(--pv2-ink-strong)]">¿Quedó alguna duda técnica o legal?</p>
                        <p className="text-[var(--pv2-muted)] leading-relaxed">
                            Revisá nuestra documentación legal o escribinos directamente.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <Link href="/contact" className="pv2-btn-white px-3.5 py-2 rounded-lg text-xs font-semibold">
                                Ir a Contacto
                            </Link>
                            <Link href="/legal" className="pv2-btn-secondary px-3.5 py-2 rounded-lg text-xs font-medium">
                                Centro legal
                            </Link>
                        </div>
                    </div>
                </aside>

                {/* Acordeón Obsidian */}
                <div className="lg:col-span-8">
                    <FaqAccordion faqs={faqs} />
                </div>
            </div>
        </div>
    )
}
