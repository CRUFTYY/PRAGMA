'use client'

import { Github, Linkedin } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
    return (
        <footer className="w-full bg-[#050505] border-t-2 border-t-transparent relative">
            {/* Blue/Emerald gradient border at the bottom */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>

            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Left Links */}
                <div className="flex items-center justify-center md:justify-start gap-3 md:gap-4 text-[11px] md:text-xs font-medium text-zinc-500 uppercase tracking-[0.1em] md:tracking-widest whitespace-nowrap overflow-x-auto no-scrollbar max-w-full">
                    <Link href="/blog" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Blog</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/comparativas" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Comparativas</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/herramientas" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Herramientas</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/privacy" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Privacidad</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/terms" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Términos</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/legal-notice" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Aviso Legal</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/cookies" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Cookies</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/faq" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">FAQ</Link>
                    <span className="text-zinc-800" aria-hidden="true">•</span>
                    <Link href="/contact" className="hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white">Contacto</Link>
                </div>

                {/* Centered Authorship */}
                <div className="text-center">
                    <p className="text-[10px] tracking-[0.2em] text-zinc-400 uppercase font-medium">
                        CREATED BY <span className="text-zinc-300 font-bold">ELÍAS MATEO · CRUFTY</span>
                    </p>
                </div>

                {/* Right Social Icons */}
                <div className="flex items-center gap-6">
                    <Link
                        href="https://github.com/CRUFTYY"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white"
                        aria-label="GitHub"
                    >
                        <Github className="w-5 h-5" />
                    </Link>
                    <Link
                        href="https://www.linkedin.com/in/elias-mateo/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-zinc-400 hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:text-white"
                        aria-label="LinkedIn"
                    >
                        <Linkedin className="w-5 h-5" />
                    </Link>
                </div>
            </div>
        </footer>
    )
}
