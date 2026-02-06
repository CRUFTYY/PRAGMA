import AuthButton from '@/components/auth-button'
import { Shield, Brain, TrendingUp } from 'lucide-react'

export default function Home() {
    return (
        <main className="flex flex-col items-center justify-center min-h-screen p-6 md:p-24 selection:bg-white selection:text-black">

            {/* Hero Section */}
            <section className="flex flex-col items-center text-center max-w-4xl space-y-8 mb-32 fade-in">
                <div className="inline-block px-3 py-1 mb-6 text-xs tracking-widest uppercase border border-white/20 rounded-full text-zinc-400">
                    PRAGMA v1.0
                </div>

                <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
                    Deja de seguir precios.<br />
                    Empieza a gobernar tu capital.
                </h1>

                <p className="text-xl md:text-2xl text-zinc-400 max-w-2xl leading-relaxed">
                    Una capa de inteligencia narrativa sobre tu dinero. Enfrenta tu propia lógica de inversión sin el ruido del mercado.
                </p>

                <div className="pt-8">
                    <AuthButton />
                </div>
            </section>

            {/* The Problem */}
            <section className="grid md:grid-cols-3 gap-12 max-w-6xl mb-32 text-center md:text-left">
                <div className="p-6 border border-white/5 rounded-2xl bg-white/5 backdrop-blur-sm hover:border-white/10 transition-colors">
                    <Shield className="w-10 h-10 mb-4 text-white" />
                    <h3 className="text-xl font-semibold mb-2">Unificación</h3>
                    <p className="text-zinc-400">
                        Tus activos están dispersos. Tu estrategia no debería estarlo. Centraliza tu visión, no tus claves privadas.
                    </p>
                </div>

                <div className="p-6 border border-white/5 rounded-2xl bg-white/5 backdrop-blur-sm hover:border-white/10 transition-colors">
                    <Brain className="w-10 h-10 mb-4 text-white" />
                    <h3 className="text-xl font-semibold mb-2">Tesis</h3>
                    <p className="text-zinc-400">
                        ¿Por qué compraste? Si no puedes escribirlo, es una apuesta, no una inversión. Registro obligatorio de lógica.
                    </p>
                </div>

                <div className="p-6 border border-white/5 rounded-2xl bg-white/5 backdrop-blur-sm hover:border-white/10 transition-colors">
                    <TrendingUp className="w-10 h-10 mb-4 text-white" />
                    <h3 className="text-xl font-semibold mb-2">Deriva</h3>
                    <p className="text-zinc-400">
                        Mide qué tanto te alejas de tu plan original. Detecta sesgos emocionales antes de que destruyan tu capital.
                    </p>
                </div>
            </section>
        </main>
    )
}
