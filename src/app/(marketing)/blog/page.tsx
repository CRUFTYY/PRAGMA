import { Metadata } from 'next'
import { posts } from '@/lib/blog-posts'
import { BlogIndexClient, type BlogIndexEntry } from '@/components/marketing/blog-index-client'

export const metadata: Metadata = {
    title: 'Blog — Gobernanza de Capital e Inteligencia Narrativa | PRAGMA.investments',
    description:
        'Artículos expertos sobre gobernanza de capital, auditoría de portafolio, estrategias de inversión sistemática y cómo tomar el control analítico de tu patrimonio en Argentina.',
    alternates: {
        canonical: '/blog',
    },
    keywords: [
        'blog finanzas argentina',
        'gobernanza de capital artículos',
        'tracker de portafolio guía',
        'inversiones argentina educación',
        'auditoría portafolio',
        'educación financiera argentina',
        'inteligencia narrativa inversiones',
        'gestión patrimonial blog',
    ],
    openGraph: {
        title: 'Blog — Gobernanza de Capital e Inteligencia Narrativa',
        description:
            'Análisis profundo sobre inversión sistemática, gestión de riesgo y gobernanza de capital para el inversor moderno.',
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

function estimateReadingTime(blocks: (typeof posts)[string]['blocks']): string {
    const words = blocks.reduce((acc, b) => {
        if ('text' in b) return acc + b.text.split(/\s+/).length
        if ('html' in b) return acc + b.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length
        if ('body' in b) return acc + b.body.split(/\s+/).length
        if ('items' in b && Array.isArray(b.items)) {
            return acc + b.items.reduce((s, it) => s + (typeof it === 'string' ? it.split(/\s+/).length : (it.q + ' ' + it.a).split(/\s+/).length), 0)
        }
        return acc + 12
    }, 0)
    const mins = Math.max(3, Math.round(words / 190))
    return `${mins} min`
}

export default function BlogIndex() {
    const entries: BlogIndexEntry[] = sortedPosts.map(([slug, p]) => ({
        slug,
        title: p.title,
        description: p.description,
        date: p.date,
        dateISO: p.dateISO,
        category: p.category,
        readingTime: estimateReadingTime(p.blocks),
        keywords: p.keywords,
    }))

    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] pt-28 pb-24 px-5 sm:px-8">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

            <div className="max-w-6xl mx-auto space-y-12">
                <header className="max-w-3xl space-y-4">
                    <h1 className="pv2-editorial text-4xl sm:text-5xl text-[var(--pv2-ink-strong)] tracking-[-0.025em] leading-[1.06]">
                        Archivo de Gobernanza Patrimonial
                    </h1>
                    <p className="text-base text-[var(--pv2-muted)] leading-relaxed">
                        Ensayos técnicos sobre métricas de riesgo, bonos soberanos argentinos, arbitraje de CEDEARs y disciplina operativa sin sesgos emocionales.
                    </p>
                </header>

                <BlogIndexClient posts={entries} />
            </div>
        </div>
    )
}
