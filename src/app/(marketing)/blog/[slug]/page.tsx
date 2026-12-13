import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AmbientGlow } from '@/components/ui/ambient-glow'
import { posts, type Block } from '@/lib/blog-posts'

type Props = { params: Promise<{ slug: string }> }


// ─── Static params & metadata ──────────────────────────────────────────────────
export async function generateStaticParams() {
    return Object.keys(posts).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    const post = posts[slug]
    if (!post) return {}
    return {
        title: post.title,
        description: post.description,
        alternates: { canonical: `/blog/${slug}` },
        keywords: post.keywords,
        openGraph: {
            type: 'article',
            title: post.title,
            description: post.description,
            url: `/blog/${slug}`,
            publishedTime: post.dateISO,
            modifiedTime: post.dateISO,
            authors: ['PRAGMA.investments'],
            tags: post.keywords,
        },
        twitter: {
            card: 'summary_large_image',
            title: post.title,
            description: post.description,
        },
    }
}

// ─── Content renderer ──────────────────────────────────────────────────────────
// Clases completas por acento: Tailwind no genera clases armadas interpoladas en template strings
const ACCENT_CLASSES = {
    emerald: {
        category: 'text-emerald-400',
        selection: 'selection:bg-emerald-500/30',
        links: '[&_:is(p,li)_a]:text-emerald-300 [&_:is(p,li)_a]:bg-emerald-500/10 [&_:is(p,li)_a]:border-emerald-500/30 hover:[&_:is(p,li)_a]:bg-emerald-500/20 hover:[&_:is(p,li)_a]:border-emerald-500/50',
        ctaBox: 'border-emerald-500/30 shadow-emerald-900/5',
        ctaLink: 'text-emerald-400 hover:text-emerald-300',
    },
    orange: {
        category: 'text-orange-400',
        selection: 'selection:bg-orange-500/30',
        links: '[&_:is(p,li)_a]:text-orange-300 [&_:is(p,li)_a]:bg-orange-500/10 [&_:is(p,li)_a]:border-orange-500/30 hover:[&_:is(p,li)_a]:bg-orange-500/20 hover:[&_:is(p,li)_a]:border-orange-500/50',
        ctaBox: 'border-orange-500/30 shadow-orange-900/5',
        ctaLink: 'text-orange-400 hover:text-orange-300',
    },
    blue: {
        category: 'text-blue-400',
        selection: 'selection:bg-blue-500/30',
        links: '[&_:is(p,li)_a]:text-blue-300 [&_:is(p,li)_a]:bg-blue-500/10 [&_:is(p,li)_a]:border-blue-500/30 hover:[&_:is(p,li)_a]:bg-blue-500/20 hover:[&_:is(p,li)_a]:border-blue-500/50',
        ctaBox: 'border-blue-500/30 shadow-blue-900/5',
        ctaLink: 'text-blue-400 hover:text-blue-300',
    },
    violet: {
        category: 'text-violet-400',
        selection: 'selection:bg-violet-500/30',
        links: '[&_:is(p,li)_a]:text-violet-300 [&_:is(p,li)_a]:bg-violet-500/10 [&_:is(p,li)_a]:border-violet-500/30 hover:[&_:is(p,li)_a]:bg-violet-500/20 hover:[&_:is(p,li)_a]:border-violet-500/50',
        ctaBox: 'border-violet-500/30 shadow-violet-900/5',
        ctaLink: 'text-violet-400 hover:text-violet-300',
    },
} as const
type Accent = keyof typeof ACCENT_CLASSES

function renderBlock(block: Block, index: number, accent: Accent) {
    switch (block.t) {
        case 'h2':
            return <h2 key={index} className="text-2xl md:text-3xl mt-16 mb-6 font-bold text-white tracking-tight">{block.text}</h2>
        case 'h3':
            return <h3 key={index} className="text-xl mt-12 mb-4 font-bold text-white tracking-tight">{block.text}</h3>
        case 'p':
            return <p key={index} className="mb-8 text-[17px] md:text-lg leading-[1.85] text-zinc-300" dangerouslySetInnerHTML={{ __html: block.html }} />
        case 'ul':
            return (
                <ul key={index} className="mb-10 space-y-4 list-none pl-0">
                    {block.items.map((item, i) => (
                        <li key={i} className="text-[17px] md:text-lg leading-[1.85] text-zinc-300 relative pl-6 before:content-[''] before:absolute before:left-1 before:top-[14px] before:w-1.5 before:h-1.5 before:bg-zinc-500 before:rounded-full" dangerouslySetInnerHTML={{ __html: item }} />
                    ))}
                </ul>
            )
        case 'formula':
            return (
                <div key={index} className="bg-zinc-900/80 border border-zinc-700/50 rounded-xl p-6 md:p-8 my-10 font-mono shadow-lg shadow-black/20">
                    <div className="text-white text-sm md:text-base font-semibold mb-3">{block.formula}</div>
                    <div className="text-zinc-400 text-sm font-sans leading-relaxed">{block.description}</div>
                </div>
            )
        case 'table':
            return (
                <div key={index} className="scroll-fade-x my-10 border border-zinc-800 rounded-xl">
                    <table className="w-full text-sm border-collapse min-w-[600px]">
                        <thead>
                            <tr className="bg-zinc-900/80 border-b border-zinc-800">
                                {block.headers.map((h, i) => (
                                    <th key={i} className="p-4 text-left text-zinc-300 font-semibold">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                            {block.rows.map((row, ri) => (
                                <tr key={ri} className="hover:bg-zinc-900/40 transition-colors">
                                    {row.map((cell, ci) => (
                                        <td key={ci} className="p-4 text-zinc-400 leading-relaxed">{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )
        case 'callout':
            return (
                <div key={index} className={`bg-zinc-900/40 border ${ACCENT_CLASSES[accent].ctaBox} p-8 rounded-2xl my-12 shadow-lg`}>
                    <h3 className="text-xl font-bold text-white mb-3 mt-0">{block.title}</h3>
                    <p className={`text-zinc-300 text-[17px] leading-[1.8] ${block.cta ? 'mb-6' : 'mb-0'}`}>{block.body}</p>
                    {block.cta && (
                        <a
                            href={block.cta.href}
                            className={`inline-flex items-center gap-2 text-sm font-bold ${ACCENT_CLASSES[accent].ctaLink} transition-colors no-underline uppercase tracking-wide`}
                        >
                            {block.cta.label} <span className="text-lg leading-none transition-transform hover:translate-x-1">→</span>
                        </a>
                    )}
                </div>
            )
        case 'warning':
            return (
                <div key={index} className="bg-yellow-950/20 border border-yellow-600/30 p-6 md:p-8 rounded-xl my-10 flex items-start gap-4">
                    <span className="text-2xl leading-none mt-0.5">⚠️</span>
                    <p className="text-yellow-200/90 text-[17px] leading-[1.8] m-0">{block.text}</p>
                </div>
            )
        case 'faq':
            return (
                <div key={index} className="not-prose my-16">
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 tracking-tight">Preguntas Frecuentes</h2>
                    <div className="space-y-5">
                        {block.items.map((item, i) => (
                            <div key={i} className="border border-zinc-800 rounded-2xl p-6 md:p-8 bg-zinc-950/50 hover:bg-zinc-900/50 transition-colors">
                                <p className="font-bold text-zinc-100 text-lg mb-3">{item.q}</p>
                                <p className="text-zinc-400 text-[17px] leading-[1.85] m-0">{item.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )
        default:
            return null
    }
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default async function BlogPost({ params }: Props) {
    const { slug } = await params
    const post = posts[slug]
    if (!post) notFound()

    const url = `https://pragma.investments/blog/${slug}`

    const articleSchema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.dateISO,
        dateModified: post.dateISO,
        url,
        image: {
            '@type': 'ImageObject',
            url: `https://pragma.investments/blog/${slug}/opengraph-image`,
            width: 1200,
            height: 630,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        author: {
            '@type': 'Person',
            '@id': 'https://pragma.investments/autor/elias-mateo',
            name: 'Elías Mateo',
            url: 'https://pragma.investments/autor/elias-mateo',
        },
        publisher: {
            '@type': 'Organization',
            name: 'PRAGMA.investments',
            logo: { '@type': 'ImageObject', url: 'https://pragma.investments/logo.png' },
        },
        inLanguage: 'es-AR',
        articleSection: post.category,
        keywords: post.keywords.join(', '),
        isAccessibleForFree: true,
    }

    const faqBlocks = post.blocks.filter(
        (b): b is { t: 'faq'; items: Array<{ q: string; a: string }> } => b.t === 'faq',
    )
    const faqSchema = faqBlocks.length > 0 ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqBlocks.flatMap(b => b.items).map(item => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
    } : null

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pragma.investments/blog' },
            { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
    }

    const accent: Accent = post.accentColor in ACCENT_CLASSES ? (post.accentColor as Accent) : 'emerald'
    const accentClasses = ACCENT_CLASSES[accent]

    return (
        <div className={`min-h-screen bg-[var(--pv2-bg)] text-white pt-24 pb-16 px-6 relative ${accentClasses.selection}`}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
            <AmbientGlow placement="top-right" size={600} />
            <article className="max-w-3xl mx-auto relative z-10">
                <header className="mb-12">
                    <div className="flex items-center gap-4 text-sm text-zinc-500 mb-6">
                        <span className={`${accentClasses.category} font-medium`}>{post.category}</span>
                        <span>•</span>
                        <time dateTime={post.dateISO}>{post.date}</time>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-6 leading-[1.1]">
                        {post.title}
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light">
                        {post.subtitle}
                    </p>
                </header>

                <div className={`
                    prose prose-invert max-w-none text-zinc-300
                    [&_strong]:text-white
                    [&_:is(p,li)_a]:relative [&_:is(p,li)_a]:inline [&_:is(p,li)_a]:font-medium [&_:is(p,li)_a]:no-underline [&_:is(p,li)_a]:border [&_:is(p,li)_a]:px-2 [&_:is(p,li)_a]:py-[2px] [&_:is(p,li)_a]:rounded-md [&_:is(p,li)_a]:transition ${accentClasses.links}
                    [&_:is(p,li)_a]:after:content-['↗'] [&_:is(p,li)_a]:after:ml-1 [&_:is(p,li)_a]:after:font-sans [&_:is(p,li)_a]:after:text-micro [&_:is(p,li)_a]:after:opacity-70
                `}>
                    {post.blocks.map((block, i) => renderBlock(block, i, accent))}
                </div>
            </article>
        </div>
    )
}
