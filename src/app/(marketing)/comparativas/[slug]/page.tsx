import { Metadata } from 'next'
import { Check, X } from 'lucide-react'
import { notFound } from 'next/navigation'

type Props = { params: Promise<{ slug: string }> }

type FeatureRow = {
    feature: string
    competitor: boolean | string
    pragma: boolean | string
}

type ComparativaConfig = {
    competitorName: string
    accentColor: string
    title: string
    metaTitle: string
    description: string
    ogTitle: string
    keywords: string[]
    subtitle: string
    tableTitle: string
    rows: FeatureRow[]
    h2: string
    paragraphs: string[]
    closing: string
    datePublished: string
}

export const comparativas: Record<string, ComparativaConfig> = {
    'alternativa-a-delta-app': {
        competitorName: 'Delta App',
        accentColor: 'blue',
        title: 'PRAGMA.investments vs Delta App — La Alternativa Definitiva',
        metaTitle: 'La Mejor Alternativa a Delta App para Inversores — PRAGMA.investments',
        description: 'Si buscás una alternativa a Delta App, PRAGMA.investments ofrece gobernanza sistémica, Stress Testing macroeconómico y Bitácoras de Tesis que ningún otro tracker financiero incluye.',
        ogTitle: 'PRAGMA.investments vs Delta App — Comparativa Completa',
        keywords: [
            'alternativa a delta app', 'alternativa a blockfolio', 'mejor tracker financiero',
            'tracker de portafolio argentina', 'mejor que delta app', 'pragma vs delta',
            'software gestión patrimonial', 'tracker crypto acciones argentina',
        ],
        subtitle: 'Delta es excelente para conocer el precio de una moneda. PRAGMA.investments es esencial para gobernar tu estrategia financiera a largo plazo.',
        tableTitle: 'Funcionalidad',
        rows: [
            { feature: 'Rastreo de precios cripto y acciones en tiempo real', competitor: true, pragma: true },
            { feature: 'Simulador de escenarios macroeconómicos (Stress Testing)', competitor: false, pragma: true },
            { feature: 'Bitácora de tesis de inversión', competitor: false, pragma: true },
            { feature: 'Dólar Blue / MEP / CCL (Argentina)', competitor: false, pragma: true },
            { feature: 'Métricas de riesgo: Sharpe Ratio, Alpha, Beta', competitor: false, pragma: true },
            { feature: 'Exportación de reportes en PDF', competitor: false, pragma: true },
            { feature: 'Alertas de precio por email', competitor: 'Solo push', pragma: true },
        ],
        h2: 'Más que un tracker de precios, un sistema de gobernanza',
        paragraphs: [
            'Apps como Delta o Blockfolio democratizaron el seguimiento de criptomonedas y acciones. Sin embargo, su enfoque radica primariamente en notificar sobre precios de mercado. Esto alimenta la <strong>dopamina transaccional</strong> y promueve mirar la pantalla decenas de veces al día sin ejecutar un plan real. El antídoto es la <a href="/blog/por-que-inversores-pierden-sin-gobernanza">gobernanza de capital sistémica</a>.',
            'PRAGMA.investments, al integrar el mercado cambiario paralelo argentino (Dólar CCL / MEP / Blue) con un motor de simulación profundo y una Bitácora de Tesis obligatoria, permite pasar de un rol pasivo a un rol <strong>completamente auditable</strong>. Cada decisión queda registrada con su justificación, horizonte temporal y nivel de convicción.',
            'El inversor serio no necesita ver el precio de Bitcoin 50 veces al día. Necesita saber si su portafolio sobreviviría una caída del 40% en cripto combinada con una devaluación del 30% del peso argentino. Eso solo lo resuelve un simulador de escenarios, no una app de notificaciones de precios.',
        ],
        closing: 'Si tu objetivo es pasar de observador de mercado a gobernante de tu propio capital, PRAGMA.investments es la única alternativa real a Delta App.',
        datePublished: '2026-01-01T00:00:00Z',
    },

    'pragma-vs-portfolio-performance': {
        competitorName: 'Portfolio Performance',
        accentColor: 'violet',
        title: 'PRAGMA.investments vs Portfolio Performance — Nube vs Desktop',
        metaTitle: 'PRAGMA.investments vs Portfolio Performance — ¿Cuál Tracker es Mejor?',
        description: 'Portfolio Performance es poderoso pero local y manual. PRAGMA.investments ofrece la misma profundidad analítica en la nube, con precios automáticos, Stress Testing y soporte para el mercado argentino.',
        ogTitle: 'PRAGMA.investments vs Portfolio Performance — Comparativa Técnica',
        keywords: [
            'pragma vs portfolio performance', 'alternativa a portfolio performance',
            'tracker portafolio nube', 'portfolio performance argentina',
            'mejor que portfolio performance', 'portfolio manager online argentina',
            'software gestión inversiones online',
        ],
        subtitle: 'Portfolio Performance te da control total desde tu escritorio. PRAGMA.investments te da el mismo poder analítico desde cualquier dispositivo, con datos automáticos y Stress Testing integrado.',
        tableTitle: 'Funcionalidad',
        rows: [
            { feature: 'Seguimiento multi-activo (acciones, cripto, bonos)', competitor: true, pragma: true },
            { feature: 'Acceso en la nube (web, móvil)', competitor: false, pragma: true },
            { feature: 'Actualización de precios automática', competitor: 'Manual / Import', pragma: true },
            { feature: 'Simulador de escenarios macroeconómicos', competitor: false, pragma: true },
            { feature: 'Bitácora de tesis de inversión', competitor: false, pragma: true },
            { feature: 'Soporte CEDEARs y mercado argentino', competitor: false, pragma: true },
            { feature: 'Métricas de riesgo avanzadas (Sharpe, Alpha, Beta)', competitor: 'Limitado', pragma: true },
            { feature: 'Interfaz moderna y sin configuración compleja', competitor: false, pragma: true },
        ],
        h2: 'El poder de Portfolio Performance sin la complejidad de instalación',
        paragraphs: [
            'Portfolio Performance es una aplicación de escritorio Java de código abierto, ampliamente respetada por su profundidad analítica. Sin embargo, requiere instalación local, configuración técnica considerable, y depende de importaciones manuales de precios o feeds de datos que frecuentemente fallan o requieren actualizaciones.',
            'Para el inversor argentino esto representa un obstáculo adicional: configurar tipos de cambio Blue/<a href="/blog/dolar-mep-vs-ccl-diferencias">MEP/CCL</a>, <a href="/blog/cedears-guia-completa-2026">CEDEARs</a> y bonos soberanos en Portfolio Performance es una tarea técnica no documentada que consume horas. PRAGMA.investments resuelve todo eso de fábrica, con datos de tipos de cambio argentinos en tiempo real integrados en la plataforma.',
            'Más importante aún: Portfolio Performance no tiene un <strong>Simulador de Escenarios Macroeconómicos</strong> ni una <strong>Bitácora de Tesis</strong>. Puede decirte cómo le fue a tu portafolio históricamente, pero no puede simular qué pasaría si el peso se devalúa un 50% o si Bitcoin cae a los 20.000 USD mañana.',
        ],
        closing: 'Si valorás Portfolio Performance pero querés analítica en la nube, datos automáticos y Stress Testing real para el mercado argentino, PRAGMA.investments es la evolución natural.',
        datePublished: '2026-01-15T00:00:00Z',
    },

    'por-que-excel-no-alcanza': {
        competitorName: 'Excel / Google Sheets',
        accentColor: 'emerald',
        title: 'Por qué Excel No Alcanza para Gestionar Inversiones Serias',
        metaTitle: 'Por qué Excel No Alcanza para Gestión de Inversiones — PRAGMA.investments',
        description: 'Las hojas de cálculo son el punto de partida de todo inversor, pero no escalan. Descubrí por qué PRAGMA.investments reemplaza a Excel para la gestión patrimonial seria: precios automáticos, Stress Testing y auditoría sistémica.',
        ogTitle: 'Excel vs PRAGMA.investments — Por qué la Hoja de Cálculo ya No Alcanza',
        keywords: [
            'excel para inversiones limitaciones', 'reemplazar excel inversiones',
            'alternativa a excel para portafolio', 'por que excel no alcanza inversiones',
            'gestión patrimonial sin excel', 'mejor que google sheets para invertir',
            'tracker portafolio profesional argentina',
        ],
        subtitle: 'Excel fue el primer tracker de portafolio de todos. Pero cuando el patrimonio crece, las fórmulas se rompen, los precios quedan desactualizados y la gestión del riesgo se convierte en ficción.',
        tableTitle: 'Capacidad',
        rows: [
            { feature: 'Seguimiento básico de patrimonio', competitor: 'Manual', pragma: 'Automático' },
            { feature: 'Actualización de precios en tiempo real', competitor: false, pragma: true },
            { feature: 'Simulador de escenarios macroeconómicos', competitor: false, pragma: true },
            { feature: 'Bitácora de tesis con auditoría', competitor: false, pragma: true },
            { feature: 'Métricas de riesgo (Sharpe, Alpha, Beta, Volatilidad)', competitor: 'Solo expertos en fórmulas', pragma: true },
            { feature: 'Escalabilidad con 50+ activos', competitor: 'Muy difícil', pragma: true },
            { feature: 'Exportación de reportes profesionales PDF', competitor: 'Manual y tedioso', pragma: true },
            { feature: 'Errores humanos en cálculos', competitor: 'Alto riesgo', pragma: 'Eliminado' },
            { feature: 'Tipos de cambio argentinos (MEP/CCL/Blue)', competitor: false, pragma: true },
        ],
        h2: 'El problema no es Excel. El problema es seguir usándolo cuando el patrimonio escala.',
        paragraphs: [
            'Empezar con una hoja de cálculo es completamente racional. Cuando tenés 3 activos y USD 5.000 en juego, Excel resuelve el problema. Pero cuando el portafolio crece a 15 activos, múltiples monedas, CEDEARs, bonos soberanos y cripto, la hoja de cálculo se convierte en una trampa de complejidad y riesgo operacional.',
            'El riesgo más silencioso de Excel no son las fórmulas rotas: es la <strong>opacidad narrativa</strong>. Una celda que muestra "+22% en el año" no te dice si compraste porque tenías una tesis fundamentada o porque viste un tweet. PRAGMA.investments te obliga a justificar cada operación antes de ejecutarla, construyendo una <a href="/blog/por-que-inversores-pierden-sin-gobernanza">bitácora auditada</a> de todas tus decisiones financieras.',
            'Adicionalmente, simular escenarios en Excel requiere construir modelos complejos que la mayoría no tiene capacidad ni tiempo de mantener. ¿Qué pasa con tu patrimonio si el dólar blue se duplica y el S&P 500 cae un 30% al mismo tiempo? Métricas como el <a href="/blog/como-calcular-maximum-drawdown">Maximum Drawdown</a> te dan esa respuesta en segundos con PRAGMA.investments. En Excel, es una tarde entera de trabajo, si es que el modelo está bien construido.',
        ],
        closing: 'Excel es una herramienta de productividad general. PRAGMA.investments es una plataforma de gobernanza de capital. Si tu patrimonio importa, la diferencia importa.',
        datePublished: '2026-02-01T00:00:00Z',
    },
}

export async function generateStaticParams() {
    return Object.keys(comparativas).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const data = comparativas[slug]
    if (!data) return {}

    return {
        title: data.metaTitle,
        description: data.description,
        alternates: { canonical: `/comparativas/${slug}` },
        keywords: data.keywords,
        openGraph: {
            title: data.ogTitle,
            description: data.description,
            url: `/comparativas/${slug}`,
            type: 'article',
            publishedTime: data.datePublished,
            authors: ['PRAGMA.investments'],
            images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: data.ogTitle }],
        },
        twitter: {
            card: 'summary_large_image',
            title: data.metaTitle,
            description: data.description,
            images: ['/opengraph-image'],
        },
    }
}

const colorMap: Record<string, { badge: string; check: string; bg: string; glow: string; prose: string }> = {
    blue: {
        badge: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
        check: 'text-blue-500',
        bg: 'bg-blue-900/10',
        glow: 'left-1/4',
        prose: 'prose-blue',
    },
    violet: {
        badge: 'bg-violet-500/10 border-violet-500/20 text-violet-400',
        check: 'text-violet-500',
        bg: 'bg-violet-900/10',
        glow: 'right-1/4',
        prose: 'prose-violet',
    },
    emerald: {
        badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
        check: 'text-emerald-500',
        bg: 'bg-emerald-900/10',
        glow: 'left-1/4',
        prose: 'prose-emerald',
    },
}

function CellValue({ value, checkClass }: { value: boolean | string; checkClass: string }) {
    if (value === true) return <Check className={`${checkClass} w-5 h-5`} />
    if (value === false) return <X className="text-zinc-700 w-5 h-5" />
    return <span className="text-xs text-zinc-400 text-center">{value}</span>
}

export default async function ComparativaPage({ params }: Props) {
    const { slug } = await params
    const data = comparativas[slug]
    if (!data) notFound()

    const colors = colorMap[data.accentColor] ?? colorMap.blue
    const url = `https://pragma.investments/comparativas/${slug}`

    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: data.title,
        description: data.description,
        datePublished: data.datePublished,
        dateModified: data.datePublished,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: { '@type': 'Organization', name: 'PRAGMA.investments', url: 'https://pragma.investments' },
        publisher: {
            '@type': 'Organization',
            name: 'PRAGMA.investments',
            logo: { '@type': 'ImageObject', url: 'https://pragma.investments/logo.png' },
        },
        inLanguage: 'es-AR',
        articleSection: 'Comparativas de Software',
        keywords: data.keywords.join(', '),
        isAccessibleForFree: true,
    }

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
            { '@type': 'ListItem', position: 2, name: 'Comparativas', item: 'https://pragma.investments/comparativas' },
            { '@type': 'ListItem', position: 3, name: data.competitorName, item: url },
        ],
    }

    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-blue-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className={`absolute top-0 ${colors.glow} w-[600px] h-[600px] ${colors.bg} blur-[150px] rounded-full pointer-events-none`} />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-16 text-center">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium mb-8 ${colors.badge}`}>
                        Comparativas de Software
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-[1.1]">
                        {data.title}
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        {data.subtitle}
                    </p>
                </header>

                {/* Comparison table */}
                <div className="bg-zinc-950/50 border border-white/5 rounded-2xl overflow-hidden mb-16">
                    <div className="grid grid-cols-3 border-b border-white/5 bg-zinc-900/30">
                        <div className="p-4 md:p-6 font-semibold text-zinc-400">{data.tableTitle}</div>
                        <div className="p-4 md:p-6 font-bold text-center border-l border-white/5">{data.competitorName}</div>
                        <div className={`p-4 md:p-6 font-bold text-center border-l border-white/5 ${colors.check}`}>PRAGMA.investments</div>
                    </div>
                    {data.rows.map((row, i) => (
                        <div key={i} className={`grid grid-cols-3 hover:bg-zinc-900/20 transition-colors ${i < data.rows.length - 1 ? 'border-b border-white/5' : ''}`}>
                            <div className="p-4 md:p-6 text-sm text-zinc-300">{row.feature}</div>
                            <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5">
                                <CellValue value={row.competitor} checkClass="text-emerald-500" />
                            </div>
                            <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5">
                                <CellValue value={row.pragma} checkClass={colors.check} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Prose content */}
                <div className={`prose prose-invert ${colors.prose} max-w-none text-zinc-300 leading-relaxed`}>
                    <h2>{data.h2}</h2>
                    {data.paragraphs.map((p, i) => (
                        <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
                    ))}
                    <div className="bg-zinc-900/50 border border-white/10 p-6 rounded-xl my-8">
                        <h3 className="text-xl font-bold text-white mb-2 mt-0">Conclusión</h3>
                        <p className="mb-4 text-zinc-400">{data.closing}</p>
                        <a
                            href="/pricing"
                            className={`inline-flex items-center gap-2 text-sm font-semibold text-${data.accentColor}-400 hover:text-${data.accentColor}-300 transition-colors no-underline`}
                        >
                            Ver planes de PRAGMA.investments <span>→</span>
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}
