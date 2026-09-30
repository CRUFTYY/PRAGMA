'use client'

import Link from 'next/link'
import { CONSENT_OPEN_EVENT } from '@/lib/cookie-consent'
// import { Github, Linkedin } from 'lucide-react'

export default function Footer() {
    return (
        <footer className="w-full bg-[#050505] border-t-2 border-t-transparent relative">
            {/* Blue/Emerald gradient border at the bottom */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>

            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Left Links */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-y-2 gap-x-3 md:gap-4 text-[11px] md:text-xs font-medium text-zinc-400 uppercase tracking-[0.1em] md:tracking-widest max-w-full">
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
                    <Link href="/refunds" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Reembolsos</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))} className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0 uppercase tracking-[inherit]">Preferencias de cookies</button>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/faq" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">FAQ</Link>
                    <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span>
                    <Link href="/contact" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Contacto</Link>
                    {/* <span className="text-zinc-800 hidden sm:inline" aria-hidden="true">•</span> */}
                    {/* <Link href="/autor/elias-mateo" className="hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white shrink-0">Autor</Link> */}
                </div>

                {/* Centered Authorship — comentado temporalmente */}
                {/* <div className="text-center">
                    <p className="text-[10px] tracking-[0.2em] text-zinc-400 uppercase font-medium mt-1 md:mt-0">
                        CREATED BY <Link href="/autor/elias-mateo" className="text-zinc-300 font-bold hover:text-white transition-colors">ELÍAS MATEO</Link> · CRUFTY
                    </p>
                </div> */}

                {/* Right Social Icons — comentado temporalmente */}
                {/* <div className="flex items-center gap-6">
                    <Link
                        href="https://github.com/CRUFTYY"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white"
                        aria-label="GitHub"
                    >
                        <Github className="w-5 h-5" />
                    </Link>
                    <Link
                        href="https://www.linkedin.com/in/elias-mateo/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-white hover:-translate-y-px transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white"
                        aria-label="LinkedIn"
                    >
                        <Linkedin className="w-5 h-5" />
                    </Link>
                </div> */}

            </div>
        </footer>
    )
}
