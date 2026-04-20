import Link from 'next/link'

export default function Footer() {
    return (
        <footer className="w-full bg-[#050505] border-t-2 border-t-transparent relative">
            {/* Blue/Emerald gradient border at the bottom */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>

            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Left Links */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-y-2 gap-x-3 md:gap-4 text-[11px] md:text-xs font-medium text-zinc-500 uppercase tracking-[0.1em] md:tracking-widest max-w-full">
                    <Link href="/pricing" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Precios</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/blog" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Blog</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/comparativas" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Comparativas</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/herramientas" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Herramientas</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/privacy" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Privacidad</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/terms" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Términos</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/legal-notice" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Aviso Legal</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/cookies" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Cookies</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/faq" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">FAQ</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/contact" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Contacto</Link>
                </div>

            </div>
        </footer>
    )
}
