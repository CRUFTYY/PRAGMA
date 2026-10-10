import { Lock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface MockLockedPageProps {
    title: string
    description: React.ReactNode
    ctaLabel?: string
}

/** Vista bloqueada del dashboard demo: invita a crear cuenta para acceder a la sección real. */
export function MockLockedPage({ title, description, ctaLabel = 'Creá tu cuenta gratis' }: MockLockedPageProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-2xl mx-auto px-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
                <Lock className="w-8 h-8 text-emerald-400" aria-hidden="true" />
            </div>

            <h1 className="text-3xl font-bold mb-4">{title}</h1>

            <p className="text-zinc-400 text-lg mb-8">{description}</p>

            <Link href="/auth" className="group flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-zinc-200 transition">
                {ctaLabel}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
            </Link>
        </div>
    )
}
