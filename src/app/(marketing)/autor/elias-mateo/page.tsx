import { Metadata } from 'next'
import Link from 'next/link'
import { posts } from '../../blog/[slug]/page'

export const metadata: Metadata = {
    title: 'ElÃ­as Mateo â€” Fundador de PRAGMA.investments',
    description: 'ElÃ­as Mateo es inversor individual, fundador de PRAGMA.investments y autor de contenidos sobre gobernanza de capital, anÃ¡lisis de riesgo y mercados financieros en Argentina.',
    alternates: {
        canonical: '/autor/elias-mateo',
    },
    openGraph: {
        title: 'ElÃ­as Mateo â€” Fundador de PRAGMA.investments',
        description: 'Inversor individual, fundador de PRAGMA.investments. Escribe sobre gobernanza de capital, mÃ©tricas de riesgo y mercados financieros en Argentina.',
        url: '/autor/elias-mateo',
        type: 'profile',
    },
    twitter: {
        card: 'summary',
        title: 'ElÃ­as Mateo â€” Fundador de PRAGMA.investments',
        description: 'Inversor individual, fundador de PRAGMA.investments. Escribe sobre gobernanza de capital y mercados financieros.',
    },
}

const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': 'https://pragma.investments/autor/elias-mateo',
    name: 'ElÃ­as Mateo',
    url: 'https://pragma.investments/autor/elias-mateo',
    sameAs: [],
    jobTitle: 'Fundador & Inversor Individual',
    worksFor: {
        '@type': 'Organization',
        '@id': 'https://pragma.investments',
        name: 'PRAGMA.investments',
        url: 'https://pragma.investments',
    },
    knowsAbout: [
        'Gobernanza de Capital',
        'GestiÃ³n de Portafolio',
        'AnÃ¡lisis de Riesgo',
        'Maximum Drawdown',
        'Ratio de Sharpe',
        'Mercado de Capitales Argentina',
        'Bonos Soberanos Argentinos',
        'DÃ³lar MEP y Contado con LiquidaciÃ³n',
        'Tesis de InversiÃ³n',
        'Finanzas Conductuales',
    ],
    description: 'Inversor individual y fundador de PRAGMA.investments, plataforma de gobernanza de capital para inversores particulares. Escribe sobre anÃ¡lisis de riesgo, mÃ©tricas cuantitativas y gestiÃ³n patrimonial en el mercado argentino.',
}

const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://pragma.investments' },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://pragma.investments/blog' },
        { '@type': 'ListItem', position: 3, name: 'ElÃ­as Mateo', item: 'https://pragma.investments/autor/elias-mateo' },
    ],
}

const accentColors: Record<string, string> = {
    emerald: 'text-emerald-400',
    orange: 'text-orange-400',
    blue: 'text-blue-400',
    violet: 'text-violet-400',
}

const sortedPosts = Object.entries(posts).sort(
    ([, a], [, b]) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime(),
)

export default function AutorEliasMateoPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

            <main className="min-h-screen text-white">
                <div className="max-w-3xl mx-auto px-6 py-24">

                    {/* Header */}
                    <div className="mb-16">
                        <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-6">Autor</p>

                        <h1 className="text-4xl font-black text-white mb-4 tracking-tight">
                            ElÃ­as Mateo
                        </h1>

                        <p className="text-zinc-400 text-lg mb-6">
                            Fundador de{' '}
                            <Link href="/" className="text-white hover:text-violet-400 transition-colors" title="PRAGMA.investments â€” plataforma de gobernanza de capital">
                                PRAGMA.investments
                            </Link>
                            {' '}Â· Inversor Individual
                        </p>

                    </div>

                    {/* Bio */}
                    <section className="mb-16" aria-labelledby="bio-heading">
                        <h2 id="bio-heading" className="text-lg font-bold text-white mb-4">Sobre mÃ­</h2>
                        <div className="space-y-4 text-zinc-400 leading-relaxed">
                            <p>
                                Soy inversor individual con foco en el mercado de capitales argentino y activos internacionales.
                                ConstruÃ­ <Link href="/" className="text-zinc-300 hover:text-white transition-colors" title="PRAGMA.investments â€” gobernanza de capital">PRAGMA.investments</Link> porque ninguna herramienta existente me
                                forzaba a documentar el <em>por quÃ©</em> detrÃ¡s de cada decisiÃ³n â€”solo el resultado.
                            </p>
                            <p>
                                La premisa es simple: la diferencia entre apostar e invertir es la trazabilidad de tus decisiones.
                                Un portafolio sin{' '}
                                <Link href="/blog/por-que-inversores-pierden-sin-gobernanza" className="text-zinc-300 hover:text-white transition-colors" title="QuÃ© es la gobernanza de capital">
                                    gobernanza de capital
                                </Link>{' '}
                                es un registro de resultados, no un sistema de decisiones.
                            </p>
                            <p>
                                Escribo sobre mÃ©tricas de riesgo cuantitativas â€”{' '}
                                <Link href="/blog/como-calcular-maximum-drawdown" className="text-zinc-300 hover:text-white transition-colors" title="QuÃ© es el Maximum Drawdown">
                                    Maximum Drawdown
                                </Link>
                                ,{' '}
                                <Link href="/blog/sharpe-ratio-que-es-como-calcularlo" className="text-zinc-300 hover:text-white transition-colors" title="Ratio de Sharpe: quÃ© es y cÃ³mo calcularlo">
                                    Ratio de Sharpe
                                </Link>{' '}
                                â€”, sobre{' '}
                                <Link href="/blog/bonos-soberanos-argentinos-al30-gd30" className="text-zinc-300 hover:text-white transition-colors" title="Bonos soberanos argentinos AL30 y GD30">
                                    instrumentos del mercado argentino
                                </Link>{' '}
                                y sobre los errores conductuales que destruyen patrimonio silenciosamente.
                            </p>
                        </div>
                    </section>

                    {/* Expertise */}
                    <section className="mb-16" aria-labelledby="expertise-heading">
                        <h2 id="expertise-heading" className="text-lg font-bold text-white mb-5">Ãreas de expertise</h2>
                        <div className="flex flex-wrap gap-2">
                            {personSchema.knowsAbout.map((topic) => (
                                <span
                                    key={topic}
                                    className="text-xs font-medium text-zinc-400 border border-zinc-800 rounded-full px-3 py-1.5"
                                >
                                    {topic}
                                </span>
                            ))}
                        </div>
                    </section>

                    {/* Articles */}
                    <section aria-labelledby="articles-heading">
                        <h2 id="articles-heading" className="text-lg font-bold text-white mb-6">ArtÃ­culos publicados</h2>
                        <div className="space-y-4">
                            {sortedPosts.map(([slug, post]) => (
                                <Link
                                    key={slug}
                                    href={`/blog/${slug}`}
                                    className="group block border border-zinc-800 hover:border-zinc-600 rounded-xl p-5 transition-colors"
                                    title={post.title}
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1 min-w-0">
                                            <p className={`text-xs font-semibold uppercase tracking-wider mb-2 ${accentColors[post.accentColor] ?? 'text-violet-400'}`}>
                                                {post.category}
                                            </p>
                                            <h3 className="text-sm font-semibold text-white group-hover:text-zinc-200 transition-colors leading-snug">
                                                {post.title}
                                            </h3>
                                        </div>
                                        <time
                                            dateTime={post.dateISO}
                                            className="text-xs text-zinc-600 shrink-0 pt-0.5"
                                        >
                                            {post.date}
                                        </time>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* CTA */}
                    <div className="mt-16 pt-12 border-t border-zinc-900">
                        <p className="text-zinc-500 text-sm mb-4">
                            Â¿QuerÃ©s aplicar estos principios a tu propio portafolio?
                        </p>
                        <Link
                            href="/pricing"
                            className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors rounded-lg px-5 py-2.5"
                            title="Ver planes de PRAGMA.investments"
                        >
                            Ver planes disponibles
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </main>
        </>
    )
}

