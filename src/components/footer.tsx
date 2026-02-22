'use client'

import { Github, Linkedin } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
    return (
        <footer className="w-full bg-[#050505] border-t-2 border-t-transparent relative">
            {/* Blue/Emerald gradient border at the bottom */}
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-30"></div>

            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Left space for alignment balance if needed, or empty */}
                <div className="hidden md:block w-24"></div>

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
                        className="text-zinc-400 hover:text-white transition-colors"
                        aria-label="GitHub"
                    >
                        <Github className="w-5 h-5" />
                    </Link>
                    <Link
                        href="https://www.linkedin.com/in/elias-mateo/"
                        target="_blank"
                        className="text-zinc-400 hover:text-white transition-colors"
                        aria-label="LinkedIn"
                    >
                        <Linkedin className="w-5 h-5" />
                    </Link>
                </div>
            </div>
        </footer>
    )
}
