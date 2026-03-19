import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'
import { Check, X } from 'lucide-react'

export const metadata: Metadata = {
    title: 'La Mejor Alternativa a Delta App | Tracker Financiero PRAGMA.investments',
    description: 'Si buscas una alternativa a Delta, PRAGMA.investments ofrece gobernanza sistémica, Simulaciones de Stress Testing y Bitácoras de Tesis que ningún otro Tracker incluye. Evaluamos las diferencias acá.',
}

export default function ComparativaDelta() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-blue-500/30">
            <LegalHeader />
            <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-900/10 blur-[150px] rounded-full pointer-events-none" />

            <article className="max-w-4xl mx-auto relative z-10">
                <header className="mb-16 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-400 mb-8">
                        Comparativas de Software
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight mb-6 leading-[1.1]">
                        Por qué PRAGMA.investments es la alternativa definitiva a Delta App
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed font-light max-w-2xl mx-auto">
                        Delta es excelente para conocer el precio de una moneda. PRAGMA.investments es esencial para gobernar tu estrategia financiera a largo plazo.
                    </p>
                </header>

                <div className="bg-zinc-950/50 border border-white/5 rounded-2xl overflow-hidden mb-16">
                    <div className="grid grid-cols-3 border-b border-white/5 bg-zinc-900/30">
                        <div className="p-4 md:p-6 font-semibold text-zinc-400">Funcionalidad Básica</div>
                        <div className="p-4 md:p-6 font-bold text-center border-l border-white/5">Delta App</div>
                        <div className="p-4 md:p-6 font-bold text-center border-l border-white/5 text-blue-400">PRAGMA.investments</div>
                    </div>
                    <div className="grid grid-cols-3 border-b border-white/5 hover:bg-zinc-900/20 transition-colors">
                        <div className="p-4 md:p-6 text-sm text-zinc-300">Rastreo de Precios Cripto y Acciones</div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><Check className="text-emerald-500 w-5 h-5" /></div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><Check className="text-blue-500 w-5 h-5" /></div>
                    </div>
                    <div className="grid grid-cols-3 border-b border-white/5 hover:bg-zinc-900/20 transition-colors">
                        <div className="p-4 md:p-6 text-sm text-zinc-300">Simulador de Escenarios (Stress Testing Macro)</div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><X className="text-zinc-700 w-5 h-5" /></div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><Check className="text-blue-500 w-5 h-5" /></div>
                    </div>
                    <div className="grid grid-cols-3 border-b border-white/5 hover:bg-zinc-900/20 transition-colors">
                        <div className="p-4 md:p-6 text-sm text-zinc-300">Bitácora de Tesis Autodirigida</div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><X className="text-zinc-700 w-5 h-5" /></div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><Check className="text-blue-500 w-5 h-5" /></div>
                    </div>
                    <div className="grid grid-cols-3 hover:bg-zinc-900/20 transition-colors">
                        <div className="p-4 md:p-6 text-sm text-zinc-300">Dólar Financiero / MEP Inteligente (Arg)</div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><X className="text-zinc-700 w-5 h-5" /></div>
                        <div className="p-4 md:p-6 flex justify-center items-center border-l border-white/5"><Check className="text-blue-500 w-5 h-5" /></div>
                    </div>
                </div>

                <div className="prose prose-invert prose-blue max-w-none text-zinc-300 leading-relaxed">
                    <h2>Más que un gestor, un sistema de gobernanza</h2>
                    <p>
                        Apps como Delta o Blockfolio hicieron un trabajo excepcional democratizando el seguimiento de criptomonedas y, más tarde, acciones. Sin embargo, su enfoque radica primariamente en notificar al usuario sobre el precio del mercado. Esto alimenta la <strong>dopamina transaccional</strong> y promueve mirar la pantalla decenas de veces al día sin ejecutar un plan real.
                    </p>
                    <p>
                        PRAGMA.investments, al integrar el mercado cambiario paralelo (Ej: Dólar CCL / MEP en Argentina) con un motor de simulación profundo, permite pasar de un rol pasivo a un rol auditable.
                    </p>
                </div>
            </article>
        </div>
    )
}
