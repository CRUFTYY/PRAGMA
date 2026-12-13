import { Metadata } from 'next'
import { Check, X } from 'lucide-react'
import { notFound } from 'next/navigation'
import { AmbientGlow } from '@/components/ui/ambient-glow'
import { comparativas } from '@/lib/comparativas-data'

type Props = { params: Promise<{ slug: string }> }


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
        },
        twitter: {
            card: 'summary_large_image',
            title: data.metaTitle,
            description: data.description,
        },
    }
}

const colorMap: Record<string, { badge: string; check: string; link: string; glow: string; prose: string }> = {
    blue: {
        badge: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
        check: 'text-blue-500',
        link: 'text-blue-400 hover:text-blue-300',
        glow: 'left-1/4',
        prose: 'prose-blue',
    },
    violet: {
        badge: 'bg-violet-500/10 border-violet-500/20 text-violet-400',
        check: 'text-violet-500',
        link: 'text-violet-400 hover:text-violet-300',
        glow: 'right-1/4',
        prose: 'prose-violet',
    },
    emerald: {
        badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
        check: 'text-emerald-500',
        link: 'text-emerald-400 hover:text-emerald-300',
        glow: 'left-1/4',
        prose: 'prose-emerald',
    },
}

function CellValue({ value, checkClass }: { value: boolean | string; checkClass: string }) {
    if (value === true) return <Check className={`${checkClass} w-5 h-5`} />
    if (value === false) return <X className="text-zinc-500 w-5 h-5" />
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
        <div className="min-h-screen bg-[var(--pv2-bg)] text-white pt-24 pb-16 px-6 relative selection:bg-blue-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <AmbientGlow placement={colors.glow === 'left-1/4' ? 'top-left' : 'top-right'} size={600} />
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
                            className={`inline-flex items-center gap-2 text-sm font-semibold ${colors.link} transition-colors no-underline`}
                        >
                            Ver planes de PRAGMA.investments <span>→</span>
                        </a>
                    </div>
                </div>
            </article>
        </div>
    )
}
