import Link from 'next/link'
import { CookiePreferencesButton } from '@/components/legal/cookie-preferences-button'
import { groupedLegalDocs, LEGAL_OWNER, SITE_NAME } from '@/lib/legal/registry'

const SITE_LINKS = [
    { href: '/pricing', label: 'Precios' },
    { href: '/herramientas', label: 'Herramientas' },
    { href: '/comparativas', label: 'Comparativas' },
    { href: '/blog', label: 'Blog' },
    { href: '/faq', label: 'Preguntas frecuentes' },
    { href: '/contact', label: 'Contacto' },
]

// Accesos que la normativa de consumo pide visibles (Res. SCI 424/2020 y
// botón de baja): se anclan a secciones de los documentos del registro.
const EXTRA_LINKS: Record<string, { href: string; label: string }[]> = {
    compras: [
        { href: '/legal/reembolsos#formulario', label: 'Botón de arrepentimiento' },
        { href: '/legal/condiciones-venta#baja', label: 'Botón de baja' },
    ],
}

const linkCls = 'inline-flex items-center min-h-9 text-sm text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors duration-150'

export default function Footer() {
    const groups = groupedLegalDocs((d) => d.footer)

    return (
        <footer className="w-full bg-[var(--pv2-bg)] relative pb-safe border-t border-[var(--pv2-line)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
                    <nav aria-labelledby="footer-site">
                        <h2 id="footer-site" className="text-xs font-semibold text-[var(--pv2-ink-strong)] tracking-wide">{SITE_NAME}</h2>
                        <ul className="mt-3 space-y-0.5">
                            {SITE_LINKS.map((l) => (
                                <li key={l.href}><Link href={l.href} className={linkCls}>{l.label}</Link></li>
                            ))}
                        </ul>
                    </nav>

                    {groups.map((g) => (
                        <nav key={g.id} aria-labelledby={`footer-${g.id}`}>
                            <h2 id={`footer-${g.id}`} className="text-xs font-semibold text-[var(--pv2-ink-strong)] tracking-wide">{g.label}</h2>
                            <ul className="mt-3 space-y-0.5">
                                {g.docs.map((d) => (
                                    <li key={d.slug}><Link href={`/legal/${d.slug}`} className={linkCls}>{d.title}</Link></li>
                                ))}
                                {EXTRA_LINKS[g.id]?.map((l) => (
                                    <li key={l.href}><Link href={l.href} className={`${linkCls} text-[var(--pv2-ink)] underline underline-offset-4 decoration-white/30`}>{l.label}</Link></li>
                                ))}
                                {g.id === 'base' && (
                                    <>
                                        <li><Link href="/legal" className={linkCls}>Todos los documentos</Link></li>
                                        <li><CookiePreferencesButton className={linkCls} /></li>
                                    </>
                                )}
                            </ul>
                        </nav>
                    ))}
                </div>

                <div className="mt-12 border-t border-[var(--pv2-line)] pt-6 space-y-3 text-xs leading-relaxed text-[var(--pv2-muted)]">
                    <p className="max-w-[80ch]">
                        {SITE_NAME} es una herramienta de análisis y registro. No brinda asesoramiento financiero, impositivo ni legal, y nada de lo que muestra es una recomendación de compra o venta.{' '}
                        <Link href="/legal/terminos#descargo" className="text-[var(--pv2-ink)] underline underline-offset-4 hover:text-[var(--pv2-ink-strong)]">Leer el descargo</Link>
                    </p>
                    <p className="pv2-mono text-[11px] text-[var(--pv2-faint)]">© {new Date().getFullYear()} {LEGAL_OWNER} · {SITE_NAME} · Todos los derechos reservados</p>
                </div>
            </div>
        </footer>
    )
}
