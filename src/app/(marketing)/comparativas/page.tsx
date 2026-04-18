import { Metadata } from 'next'
import Link from 'next/link'
import { comparativas as comparativasData } from './[slug]/page'

export const metadata: Metadata = {
    title: 'PRAGMA.investments vs Alternativas — Comparativas de Software Financiero',
    description: 'Descubrí por qué PRAGMA.investments es la alternativa superior a Delta App, Portfolio Performance y Excel. Comparativas técnicas y funcionales para inversores argentinos.',
    alternates: {
        canonical: '/comparativas',
    },
    keywords: [
        'alternativa a delta app', 'pragma vs portfolio performance', 'mejor tracker de crypto',
        'software de gestión patrimonial argentina', 'mejor alternativa a excel para inversiones',
        'pragma vs blockfolio', 'tracker portafolio comparativa',
    ],
    openGraph: {
        title: 'PRAGMA.investments vs Alternativas — Comparativas',
        description: 'Comparativas técnicas de PRAGMA.investments contra Delta App, Portfolio Performance y Excel.',
        url: '/comparativas',
    },
}

const comparativas = [
    {
        competitor: 'Delta App / Blockfolio',
        slug: 'alternativa-a-delta-app',
        subtitle: 'El problema de rastrear solo precios vs rastrear narrativa.',
        icon: 'D'
    },
    {
        competitor: 'Portfolio Performance',
        slug: 'pragma-vs-portfolio-performance',
        subtitle: 'Automatización y Nube vs Ingreso Manual y Software Local.',
        icon: 'P'
    },
    {
        competitor: 'Hojas de Cálculo (Excel/Sheets)',
        slug: 'por-que-excel-no-alcanza',
        subtitle: 'El riesgo de la opacidad y los errores manuales en montos grandes.',
        icon: 'X'
    }
]

const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'PRAGMA.investments vs Alternativas — Comparativas de Software Financiero',
    url: 'https://pragma.investments/comparativas',
    description: 'Comparativas técnicas y funcionales de PRAGMA.investments contra Delta App, Portfolio Performance y Excel para inversores argentinos.',
    hasPart: Object.entries(comparativasData).map(([slug, data]) => ({
        '@type': 'Article',
        headline: data.title,
        url: `https://pragma.investments/comparativas/${slug}`,
        datePublished: data.datePublished,
        keywords: data.keywords.join(', '),
    })),
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Comparativas', item: 'https://pragma.investments/comparativas' },
    ],
}

export default function ComparativasIndex() {
    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-16 px-6 relative selection:bg-blue-500/30">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">PRAGMA.investments vs Alternativas</h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                        Análisis exhaustivo, técnico y objetivo comparando nuestro motor de Gobernanza de Capital con los clásicos trackers del mercado.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {comparativas.map((comp) => (
                        <Link href={`/comparativas/${comp.slug}`} key={comp.slug} className="block group">
                            <article className="h-full border border-zinc-800 rounded-2xl bg-zinc-950/50 p-6 hover:bg-zinc-900/50 hover:border-blue-500/30 transition-all duration-300 flex flex-col">
                                <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-black text-xl text-zinc-500 mb-6 group-hover:text-blue-400 group-hover:border-blue-500/30 transition-all">
                                    {comp.icon}
                                </div>
                                <h2 className="text-xl font-bold text-zinc-100 group-hover:text-white mb-3">{comp.competitor}</h2>
                                <p className="text-zinc-400 text-sm leading-relaxed flex-1">
                                    {comp.subtitle}
                                </p>
                                <div className="mt-6 flex items-center text-sm font-medium text-blue-400 group-hover:text-blue-300">
                                    Ver comparativa <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                                </div>
                            </article>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
