'use client'

import { useState } from 'react'
import { AlertCircle, TrendingDown } from 'lucide-react'

// Simple purely client-side mathematical model for demonstration / generic calculation
export function RiskCalculatorClient() {
    const [cryptoAllocation, setCryptoAllocation] = useState<number>(30)
    const [stocksAllocation, setStocksAllocation] = useState<number>(50)
    const [cashAllocation, setCashAllocation] = useState<number>(20)

    // Ensure they sum to 100 roughly
    const total = cryptoAllocation + stocksAllocation + cashAllocation
    const isBalanced = total === 100

    // Ultra-basic risk assessment math (For SEO / Linkbait purposes)
    // Real math would use historical standard deviations.
    const riskScore = (cryptoAllocation * 0.9) + (stocksAllocation * 0.4) + (cashAllocation * 0.05)
    let riskLevel = "Moderado"
    let color = "text-yellow-400"

    if (riskScore > 65) {
        riskLevel = "Agresivo / Extremo"
        color = "text-red-500"
    } else if (riskScore < 30) {
        riskLevel = "Conservador"
        color = "text-emerald-400"
    }

    const maxDrawdown = (cryptoAllocation * 0.6) + (stocksAllocation * 0.25) // Estimate 60% drop in crypto, 25% in stocks

    return (
        <div className="bg-zinc-950 border border-white/10 rounded-2xl p-6 md:p-8 mt-12">
            <h2 className="text-2xl font-bold mb-6">Simulador de Riesgo Sistémico</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm font-medium text-zinc-300">Criptoactivos (Alta Volatilidad)</label>
                            <span className="text-sm text-zinc-500">{cryptoAllocation}%</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="100"
                            value={cryptoAllocation}
                            onChange={(e) => setCryptoAllocation(Number(e.target.value))}
                            className="w-full accent-orange-500"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm font-medium text-zinc-300">Acciones / CEDEARs (Media Volatilidad)</label>
                            <span className="text-sm text-zinc-500">{stocksAllocation}%</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="100"
                            value={stocksAllocation}
                            onChange={(e) => setStocksAllocation(Number(e.target.value))}
                            className="w-full accent-blue-500"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-sm font-medium text-zinc-300">Efectivo / Renta Fija Corta (Refugio)</label>
                            <span className="text-sm text-zinc-500">{cashAllocation}%</span>
                        </div>
                        <input
                            type="range"
                            min="0" max="100"
                            value={cashAllocation}
                            onChange={(e) => setCashAllocation(Number(e.target.value))}
                            className="w-full accent-emerald-500"
                        />
                    </div>

                    {!isBalanced && (
                        <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                            <AlertCircle className="w-4 h-4" />
                            <span>La asignación total suma {total}%. Debe sumar exactamente 100%.</span>
                        </div>
                    )}
                </div>

                <div className="bg-black/50 rounded-xl p-6 border border-white/5 flex flex-col justify-center">
                    <div className="text-center space-y-8">
                        <div>
                            <p className="text-sm text-zinc-500 uppercase tracking-widest mb-2 font-medium">Perfil de Riesgo</p>
                            <p className={`text-4xl font-black ${color}`}>{riskLevel}</p>
                        </div>

                        <div className="pt-6 border-t border-white/5">
                            <p className="text-sm text-zinc-500 uppercase tracking-widest mb-2 font-medium flex items-center justify-center gap-2">
                                <TrendingDown className="w-4 h-4" />
                                Drawdown Potencial (Caída Máx)
                            </p>
                            <p className="text-3xl font-bold text-red-400">-{maxDrawdown.toFixed(1)}%</p>
                            <p className="text-xs text-zinc-500 mt-2 max-w-xs mx-auto">
                                En un evento de estrés de mercado severo (tipo COVID-19 o Crisis 2008), tu portafolio podría perder este porcentaje. ¿Estás preparado psicológicamente?
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
