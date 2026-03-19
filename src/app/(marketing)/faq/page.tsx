'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'
import { LegalHeader } from '@/components/legal-header'

const faqs = [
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
        answer: 'PRAGMA.investments cuenta con funcionalidades principales gratuitas para el análisis básico de patrimonio. Algunas herramientas avanzadas, simulaciones y características del Coherence Radar profundo pueden ser parte de planes premium en un futuro.',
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
        answer: 'Significa dejar de ver tu dinero como montos aislados y empezar a entenderlo como un sistema interconectado, donde cada activo y cada decisión tiene un propósito claro en tu historia financiera general.',
    },
]

export default function FAQPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-purple-500/30">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        "mainEntity": faqs.map(faq => ({
                            "@type": "Question",
                            "name": faq.question,
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": faq.answer
                            }
                        }))
                    })
                }}
            />
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Preguntas Frecuentes</h1>
                    <p className="text-zinc-400 text-lg">Todo lo que necesitas saber sobre PRAGMA.investments y la inteligencia narrativa.</p>
                </div>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <FAQItem key={index} question={faq.question} answer={faq.answer} />
                    ))}
                </div>
            </div>
        </div>
    )
}

function FAQItem({ question, answer }: { question: string, answer: string }) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="border border-zinc-800 rounded-xl bg-zinc-950/95 overflow-hidden transition-all duration-300">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
            >
                <span className="text-lg font-medium text-zinc-100">{question}</span>
                <span className="ml-6 flex-shrink-0 text-zinc-400">
                    {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </span>
            </button>
            <div
                className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}
            >
                <div className="px-6 pb-6 text-zinc-400 text-base leading-relaxed">
                    {answer}
                </div>
            </div>
        </div>
    )
}
