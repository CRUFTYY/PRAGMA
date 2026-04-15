import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Blog — Gobernanza de Capital e Inteligencia Narrativa | PRAGMA.investments',
    description: 'Artículos expertos sobre gobernanza de capital, auditoría de portafolio, estrategias de inversión sistemática y cómo tomar el control analítico de tu patrimonio en Argentina.',
    alternates: {
        canonical: '/blog',
    },
    keywords: [
        'blog finanzas argentina', 'gobernanza de capital artículos', 'tracker de portafolio guía',
        'inversiones argentina educación', 'auditoría portafolio', 'educación financiera argentina',
        'inteligencia narrativa inversiones', 'gestión patrimonial blog',
    ],
    openGraph: {
        title: 'Blog — Gobernanza de Capital e Inteligencia Narrativa',
        description: 'Análisis profundo sobre inversión sistemática, gestión de riesgo y gobernanza de capital para el inversor moderno.',
        url: '/blog',
    },
}

const featuredPosts = [
    {
        title: 'Dólar MEP vs CCL: Diferencias Clave para el Inversor Argentino',
        slug: 'dolar-mep-vs-ccl-diferencias',
        description: 'MEP y CCL son dos formas legales de acceder al dólar a través del mercado de capitales. La diferencia principal: con el MEP los dólares quedan en Argentina; con el CCL, van al exterior.',
        date: '20 Mar 2026',
        category: 'Mercado Argentino',
    },
    {
        title: 'CEDEARs: Qué Son, Cómo Funcionan y Cómo Invertir (Guía 2026)',
        slug: 'cedears-guia-completa-2026',
        description: 'Guía completa sobre CEDEARs: cómo se calcula su precio, qué empresas están disponibles, cómo usarlos para el Dólar MEP y qué riesgos tener en cuenta.',
        date: '15 Mar 2026',
        category: 'Mercado Argentino',
    },
    {
        title: 'Qué es el Maximum Drawdown y Cómo Calcularlo para tu Portafolio',
        slug: 'como-calcular-maximum-drawdown',
        description: 'El Maximum Drawdown mide la peor caída histórica de un portafolio. Aprende a calcularlo, interpretarlo y usarlo para evaluar el riesgo real de tus inversiones.',
        date: '10 Mar 2026',
        category: 'Métricas de Riesgo',
    },
    {
        title: 'Por qué el 90% de los inversores pierde dinero sin Gobernanza de Capital',
        slug: 'por-que-inversores-pierden-sin-gobernanza',
        description: 'La diferencia entre apostar e invertir radica en la trazabilidad de tus decisiones. Aprende a aplicar auditoría sistémica a tu portafolio.',
        date: '27 Feb 2026',
        category: 'Estrategia',
    },
]

const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': 'https://pragma.investments/blog',
    name: 'Blog — Gobernanza de Capital e Inteligencia Narrativa',
    url: 'https://pragma.investments/blog',
    description: 'Artículos sobre gobernanza de capital, métricas de riesgo y el mercado financiero argentino.',
    inLanguage: 'es-AR',
    publisher: {
        '@type': 'Organization',
        name: 'PRAGMA.investments',
        url: 'https://pragma.investments',
    },
    blogPost: featuredPosts.map((p) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.description,
        url: `https://pragma.investments/blog/${p.slug}`,
        articleSection: p.category,
    })),
}

export default function BlogIndex() {
    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-emerald-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Gobernanza Patrimonial</h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                        Análisis profundo sobre inteligencia narrativa, gestión del riesgo y metodologías cuantitativas para el inversor moderno.
                    </p>
                </div>

                <div className="space-y-6">
                    {featuredPosts.map((post) => (
                        <Link href={`/blog/${post.slug}`} key={post.slug} className="block group">
                            <article className="border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 md:p-8 hover:bg-zinc-900/50 hover:border-emerald-500/30 transition-all duration-300">
                                <div className="flex items-center gap-4 text-sm text-zinc-500 mb-4">
                                    <span className="text-emerald-400 font-medium">{post.category}</span>
                                    <span>•</span>
                                    <time>{post.date}</time>
                                </div>
                                <h2 className="text-2xl font-bold text-zinc-100 group-hover:text-white mb-3 transition-colors">{post.title}</h2>
                                <p className="text-zinc-400 leading-relaxed max-w-3xl">
                                    {post.description}
                                </p>
                                <div className="mt-6 flex items-center text-sm font-medium text-emerald-400 group-hover:text-emerald-300">
                                    Leer artículo completo <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                                </div>
                            </article>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
