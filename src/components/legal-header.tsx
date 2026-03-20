'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import AuthButton from './auth-button'

export function LegalHeader() {
    return (
        <header className="absolute top-0 left-0 w-full z-50 px-[var(--space-6)] py-[var(--space-6)] border-b border-[var(--widget-border)] bg-[var(--app-bg)]/95 backdrop-blur-md">
            <div className="max-w-[var(--content-xl)] mx-auto flex items-center justify-between">
                <Link href="/" className="flex items-center gap-[var(--space-2)] group transition-opacity hover:opacity-80">
                    <Image src="/logo.svg" alt="PRAGMA.investments Logo" width={32} height={32} className="w-8 h-8 pointer-events-none select-none" draggable={false} onContextMenu={(e) => e.preventDefault()} />
                    <span className="font-bold text-xl tracking-wider text-[var(--text-primary)] flex items-baseline gap-0.5">
                        PRAGMA<span className="text-[20px] lowercase opacity-70 font-medium tracking-normal">.investments</span>
                    </span>
                </Link>
                
                <div className="flex items-center gap-[var(--space-4)]">
                    <Link
                        href="/"
                        className="hidden sm:flex items-center gap-[var(--space-2)] text-sm font-medium text-[var(--text-secondary)] hover:text-white transition-colors duration-[var(--transition-base)] px-[var(--space-4)] py-[var(--space-2)] rounded-lg hover:bg-[var(--btn-bg-hover)]"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Volver al inicio
                    </Link>
                    <AuthButton />
                </div>
            </div>
        </header>
    )
}
