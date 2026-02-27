'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'

export function LegalHeader() {
    return (
        <header className="absolute top-0 left-0 w-full z-50 px-6 py-6 border-b border-white/5 bg-black/95">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group transition-opacity hover:opacity-80">
                    <Image src="/logo.svg" alt="PRAGMA Logo" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <span className="font-bold text-xl tracking-wider text-white">PRAGMA</span>
                </Link>
                <Link
                    href="/"
                    className="flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors px-4 py-2 rounded-lg hover:bg-white/5"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Volver al inicio
                </Link>
            </div>
        </header>
    )
}
