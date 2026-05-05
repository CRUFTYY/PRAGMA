'use client'

import Link from 'next/link'
import { ShieldAlert } from 'lucide-react'

export default function AuthCodeError() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mb-6 border border-rose-500/20">
                <ShieldAlert className="w-10 h-10 text-rose-500" />
            </div>
            <h1 className="text-3xl font-black tracking-tight mb-4 text-white">El enlace ha expirado</h1>
            <p className="text-zinc-400 mb-8 max-w-sm text-sm leading-relaxed">
                Por seguridad, los enlaces mágicos de acceso son de un solo uso y expiran rápidamente. Por favor, solicita uno nuevo para ingresar a tu panel.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <Link
                    href="/auth"
                    className="px-8 py-3 bg-white text-black text-sm font-bold rounded-full hover:bg-zinc-200 hover:-translate-y-0.5 transition-all shadow-lg"
                >
                    Solicitar nuevo acceso
                </Link>
                <Link
                    href="/"
                    className="px-8 py-3 bg-transparent text-white text-sm font-bold rounded-full border border-white/20 hover:bg-white/5 transition-all"
                >
                    Volver a Inicio
                </Link>
            </div>
            <Link
                href="/contact"
                className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors underline underline-offset-4 mt-4"
            >
                ¿Problemas persistentes? Contactar soporte
            </Link>
        </div>
    )
}
