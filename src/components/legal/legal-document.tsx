import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Markdown, extractHeadings } from './markdown'
import { ContactForm } from './contact-form'
import { formatLegalDate, loadLegalContent } from '@/lib/legal/content'
import { LEGAL_DOCS, LEGAL_EMAIL, LEGAL_PLACE, RESPONSE_TIME, type LegalDoc } from '@/lib/legal/registry'

/** Server Component: el .md se lee en el build (páginas estáticas), sin fetch en el cliente. */
export async function LegalDocument({ doc }: { doc: LegalDoc }) {
    const { meta, body } = await loadLegalContent(doc.slug)
    const headings = extractHeadings(body)
    const others = LEGAL_DOCS.filter((d) => d.slug !== doc.slug)

    return (
        <article className="mx-auto w-full max-w-[72ch] px-4 sm:px-6 pt-28 pb-20">
            <nav aria-label="Ruta" className="text-sm text-zinc-400">
                <Link href="/legal" className="hover:text-white underline-offset-4 hover:underline">Legal</Link>
            </nav>

            <header className="mt-4 border-b border-white/[0.08] pb-8">
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white text-balance leading-[1.1]">{meta.title}</h1>
                <p className="mt-4 font-mono text-xs text-zinc-400">
                    Última actualización: <time dateTime={meta.updated}>{formatLegalDate(meta.updated)}</time> · Versión {meta.version}
                </p>
            </header>

            {headings.length > 6 && (
                <nav aria-labelledby="toc-title" className="mt-8 border-b border-white/[0.08] pb-8">
                    <h2 id="toc-title" className="text-sm font-semibold text-zinc-200">En este documento</h2>
                    <ol className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2 text-sm">
                        {headings.map((h) => (
                            <li key={h.id}>
                                <a href={`#${h.id}`} className="text-zinc-400 hover:text-white underline-offset-4 hover:underline">{h.text}</a>
                            </li>
                        ))}
                    </ol>
                </nav>
            )}

            <div className="legal-prose mt-10">
                <Markdown source={body} />
            </div>

            <p className="mt-12 border-t border-white/[0.08] pt-6 font-mono text-xs text-zinc-400">
                {LEGAL_PLACE}, <time dateTime={meta.updated}>{formatLegalDate(meta.updated)}</time>. Versión {meta.version}.
            </p>

            {doc.form && (
                <div id="formulario" className="mt-14 scroll-mt-28">
                    <ContactForm type={doc.form} />
                </div>
            )}

            <aside aria-labelledby="contact-title" className="mt-14 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
                <h2 id="contact-title" className="text-base font-semibold text-white">¿Dudas sobre este documento?</h2>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    Escribinos a <a href={`mailto:${LEGAL_EMAIL}`} className="text-white underline underline-offset-4">{LEGAL_EMAIL}</a>. Respondemos en un plazo de {RESPONSE_TIME}.
                </p>
            </aside>

            <nav aria-labelledby="others-title" className="mt-14">
                <h2 id="others-title" className="text-sm font-semibold text-zinc-200">Otros documentos legales</h2>
                <ul className="mt-4 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                    {others.map((d) => (
                        <li key={d.slug}>
                            <Link href={`/legal/${d.slug}`} className="group flex items-center justify-between gap-4 py-3 text-sm text-zinc-300 hover:text-white">
                                <span>{d.title}</span>
                                <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </article>
    )
}
