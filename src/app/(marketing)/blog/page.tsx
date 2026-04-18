import { Metadata } from 'next'
import Link from 'next/link'
import { posts } from './[slug]/page'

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

const sortedPosts = Object.entries(posts).sort(
    ([, a], [, b]) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime(),
)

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
    blogPost: sortedPosts.map(([slug, p]) => ({
        '@type': 'BlogPosting',
        headline: p.title,
        description: p.description,
        url: `https://pragma.investments/blog/${slug}`,
        datePublished: p.dateISO,
        articleSection: p.category,
        keywords: p.keywords.join(', '),
    })),
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pragma.investments/blog' },
    ],
}

export default function BlogIndex() {
    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-emerald-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">Gobernanza Patrimonial</h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                        Análisis profundo sobre inteligencia narrativa, gestión del riesgo y metodologías cuantitativas para el inversor moderno.
                    </p>
                </div>

                <div className="space-y-6">
                    {sortedPosts.map(([slug, post]) => (
                        <Link href={`/blog/${slug}`} key={slug} className="block group">
                            <article className="border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 md:p-8 hover:bg-zinc-900/50 hover:border-emerald-500/30 transition-all duration-300">
                                <div className="flex items-center gap-4 text-sm text-zinc-500 mb-4">
                                    <span className="text-emerald-400 font-medium">{post.category}</span>
                                    <span>•</span>
                                    <time dateTime={post.dateISO}>{post.date}</time>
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
