import { Lock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function MockAddTransactionPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-2xl mx-auto px-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
                <Lock className="w-8 h-8 text-emerald-400" />
            </div>

            <h1 className="text-3xl font-bold mb-4">Empezá a construir tu Portafolio</h1>

            <p className="text-zinc-400 text-lg mb-8">
                El motor de PRAGMA.investments necesita conocer tus operaciones para poder auditar tu gobernanza de capital.
                Ingresá tus compras, ventas y dividendos para tener visibilidad total sobre tu riesgo.
            </p>

            <Link href="/" className="group flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-zinc-200 transition-all">
                Crear cuenta en PRAGMA.investments
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
        </div>
    )
}
