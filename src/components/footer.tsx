import Link from 'next/link'

const FOOTER_LINKS = [
    { href: '/pricing', label: 'Precios' },
    { href: '/blog', label: 'Blog' },
    { href: '/comparativas', label: 'Comparativas' },
    { href: '/herramientas', label: 'Herramientas' },
    { href: '/privacy', label: 'Privacidad' },
    { href: '/terms', label: 'Términos' },
    { href: '/legal-notice', label: 'Aviso legal' },
    { href: '/cookies', label: 'Cookies' },
    { href: '/faq', label: 'FAQ' },
    { href: '/contact', label: 'Contacto' },
]

export default function Footer() {
    return (
        <footer className="w-full bg-app relative pb-safe">
            <div aria-hidden="true" className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"></div>

            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <nav aria-label="Enlaces del sitio">
                    <ul className="flex flex-wrap items-center justify-center md:justify-start gap-x-1 gap-y-1 text-xs font-medium text-zinc-400 uppercase tracking-wider">
                        {FOOTER_LINKS.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="inline-flex items-center min-h-11 px-2.5 rounded-md hover:text-white transition-colors duration-150"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <p className="text-xs text-zinc-500 shrink-0">
                    © {new Date().getFullYear()} PRAGMA.investments
                </p>
            </div>
        </footer>
    )
}
