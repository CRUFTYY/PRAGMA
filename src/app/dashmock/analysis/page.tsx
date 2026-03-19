import { Lock, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default function MockAnalysisPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-2xl mx-auto px-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6">
                <Lock className="w-8 h-8 text-emerald-400" />
            </div>

            <h1 className="text-3xl font-bold mb-4">Mercados y Análisis Profesional</h1>

            <p className="text-zinc-400 text-lg mb-8">
                Esta es una vista previa del <strong>Mercado de Valores</strong> y <strong>Cripto</strong> en tiempo real.
                Para acceder a las métricas avanzadas, gráficos heurísticos y radares de análisis, creá tu cuenta en PRAGMA.investments ahora mismo.
            </p>

            <Link href="/" className="group flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold hover:bg-zinc-200 transition-all">
                Registrate Gratis
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
        </div>
    )
}
