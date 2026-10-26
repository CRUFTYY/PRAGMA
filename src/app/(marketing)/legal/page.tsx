import type { Metadata } from 'next'
import Link from 'next/link'
import { groupedLegalDocs, LEGAL_EMAIL, RESPONSE_TIME, SITE_NAME } from '@/lib/legal/registry'

export const metadata: Metadata = {
    title: { absolute: `Legal - ${SITE_NAME}` },
    description: 'Términos, privacidad, cookies, Plan PRO y todos los documentos legales de PRAGMA.investments.',
    alternates: { canonical: '/legal' },
}

export default function LegalIndexPage() {
    const groups = groupedLegalDocs()

    return (
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-28 pb-20">
            <header className="max-w-[60ch]">
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-[1.1] text-balance">Documentos legales</h1>
                <p className="mt-4 text-zinc-400 leading-relaxed">
                    Documentos que regulan el acceso y uso de {SITE_NAME}, el Tratamiento de Datos Personales y la contratación del Plan PRO.
                </p>
            </header>

            <div className="mt-14 space-y-14">
                {groups.map((g) => (
                    <section key={g.id} aria-labelledby={`cat-${g.id}`}>
                        <h2 id={`cat-${g.id}`} className="text-lg font-semibold text-white tracking-tight">{g.label}</h2>
                        <ul className="mt-5 grid gap-3 md:grid-cols-2">
                            {g.docs.map((d) => {
                                const Icon = d.icon
                                return (
                                    <li key={d.slug}>
                                        <Link
                                            href={`/legal/${d.slug}`}
                                            className="group flex h-full gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition-colors hover:border-white/20 hover:bg-white/[0.04]"
                                        >
                                            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400 transition-colors group-hover:text-white" aria-hidden="true" />
                                            <span>
                                                <span className="block font-semibold text-white">{d.title}</span>
                                                <span className="mt-1 block text-sm text-zinc-400 leading-relaxed">{d.description}</span>
                                            </span>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                ))}
            </div>

            <aside aria-labelledby="legal-questions" className="mt-16 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8 max-w-2xl">
                <h2 id="legal-questions" className="text-lg font-semibold text-white">¿Preguntas?</h2>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    Escribinos a <a href={`mailto:${LEGAL_EMAIL}`} className="text-white underline underline-offset-4">{LEGAL_EMAIL}</a>. Respondemos en un plazo de {RESPONSE_TIME}.
                </p>
            </aside>
        </div>
    )
}
