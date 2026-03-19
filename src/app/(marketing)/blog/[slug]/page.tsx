import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Por qué los inversores pierden dinero sin Gobernanza | PRAGMA.investments',
    description: 'Análisis profundo de la gobernanza de capital y la inteligencia narrativa en las finanzas modernas. Evita la pérdida patrimonial con auditoría sistémica.',
}

export default function BlogPost() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30">
            <LegalHeader />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-3xl mx-auto relative z-10">
                <header className="mb-12">
                    <div className="flex items-center gap-4 text-sm text-zinc-500 mb-6">
                        <span className="text-emerald-400 font-medium">Estrategia</span>
                        <span>•</span>
                        <time>27 Feb 2026</time>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        Por qué el 90% de los inversores pierde dinero sin Gobernanza de Capital
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light">
                        La diferencia entre apostar e invertir radica en la trazabilidad de tus decisiones. Aprende a aplicar auditoría sistémica a tu portafolio.
                    </p>
                </header>

                <div className="prose prose-invert prose-emerald max-w-none text-zinc-300 leading-relaxed">
                    <h2>La Ilusión del Tracker de Portafolio Tradicional</h2>
                    <p>
                        La mayoría de los inversores utiliza hojas de cálculo o <em>trackers de portafolio</em> que solo responden a la pregunta: <strong>"¿Cuánto dinero tengo hoy?"</strong>. Esta métrica, aunque útil, es extremadamente engañosa.
                    </p>
                    <p>
                        El problema de medir el éxito financiero en base a la foto del día es que oculta el <strong>riesgo sistémico subyacente</strong>. Un portafolio que sube un 20% anual asumiendo un riesgo catastrófico (ej. concentración en un solo activo volátil) no es una buena inversión, es una bomba de tiempo.
                    </p>

                    <h2>¿Qué es la Gobernanza de Capital Sistémica?</h2>
                    <p>
                        La <strong>gobernanza de capital</strong> es el acto de someter cada decisión de inversión a un proceso de auditoría lógica y cuantitativa. No se trata solo de registrar compras y ventas, sino de vincular esas acciones a una <strong>tesis de inversión</strong> (inteligencia narrativa).
                    </p>
                    <ul>
                        <li><strong>Trazabilidad:</strong> Poder justificar <em>por qué</em> se tomó una decisión seis meses atrás.</li>
                        <li><strong>Simulación de Escenarios:</strong> Medir la resiliencia del portafolio ante eventos macroeconómicos adversos (ej. <em>¿Qué pasa si el dólar blue en Argentina colapsa un 30%?</em>).</li>
                        <li><strong>Unidad de Cuenta Dinámica:</strong> Medir el patrimonio no solo en una moneda fiat inflacionaria, sino en poder adquisitivo real.</li>
                    </ul>

                    <div className="bg-zinc-900/50 border border-emerald-500/20 p-6 rounded-xl my-8">
                        <h3 className="text-xl font-bold text-white mb-2 mt-0">La Solución de PRAGMA.investments</h3>
                        <p className="mb-0 text-zinc-400">
                            PRAGMA.investments fue diseñado exactamente para resolver este vacío. Integrando un motor de precios en tiempo real con un Simulador de Escenarios y una Bitácora de Tesis, transformamos datos crudos en inteligencia accionable, permitiendo una <em>gobernanza de capital</em> profunda e indiscutible.
                        </p>
                    </div>
                </div>
            </article>
        </div>
    )
}
