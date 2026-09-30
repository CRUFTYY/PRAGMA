
'use client'

import { useState } from 'react'
import { applyStressScenario, StressScenario } from '@/lib/simulation-engine'
import { SerializedAssetPosition } from '@/lib/finance'
import { AlertCircle, TrendingDown, RefreshCcw } from 'lucide-react'

interface StressTestProps {
    positions: SerializedAssetPosition[]
}

const SCENARIO_LABELS: Record<StressScenario, string> = {
    '2008': 'Crisis Financiera 2008',
    'COVID': 'Crash COVID-19 (2020)',
    'INFLATION': 'Alta Inflación Persistente',
    'AI_BOOM': 'AI Super Boom (Bull Case)'
}

export function StressTest({ positions }: StressTestProps) {
    const [selectedScenario, setSelectedScenario] = useState<StressScenario | null>(null)

    const result = selectedScenario ? applyStressScenario(positions, selectedScenario) : null

    // Calculate current total net worth for baseline
    const currentTotal = positions.reduce((sum, p) => sum + (p.currentValue || 0), 0)

    return (
        <div className="space-y-6">

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(Object.keys(SCENARIO_LABELS) as StressScenario[]).map((scenario) => (
                    <button
                        key={scenario}
                        onClick={() => setSelectedScenario(selectedScenario === scenario ? null : scenario)}
                        className={`p-3 rounded-xl border text-sm font-bold transition-all flex flex-col items-center gap-2 text-center
                            ${selectedScenario === scenario
                                ? 'bg-red-500/20 border-red-500 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                            }`}
                    >
                        <TrendingDown className={`w-5 h-5 ${selectedScenario === scenario ? 'text-red-500' : 'text-zinc-400'}`} />
                        {SCENARIO_LABELS[scenario]}
                    </button>
                ))}
            </div>

            {selectedScenario && result && (
                <div className="bg-red-950/30 border border-red-900/50 rounded-xl p-6 animate-in slide-in-from-top-4 fade-in duration-500">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-red-500/10 rounded-full">
                            <AlertCircle className="w-8 h-8 text-red-500" />
                        </div>
                        <div className="space-y-2 flex-1">
                            <h3 className="text-xl font-bold text-white">Impacto en tu Patrimonio</h3>
                            <p className="text-zinc-400 text-sm">
                                Si ocurriera un evento similar a <strong>{SCENARIO_LABELS[selectedScenario]}</strong> hoy:
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                                <div>
                                    <span className="block text-xs uppercase text-zinc-400 font-bold">Valor Actual</span>
                                    <span className="text-2xl font-mono text-zinc-300">
                                        ${new Intl.NumberFormat('en-US').format(result.netWorthDetails.before)}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-zinc-400 font-bold">Valor Post-Crisis</span>
                                    <span className="text-2xl font-mono text-white">
                                        ${new Intl.NumberFormat('en-US').format(result.netWorthDetails.after)}
                                    </span>
                                </div>
                                <div>
                                    <span className="block text-xs uppercase text-zinc-400 font-bold">Pérdida Estimada</span>
                                    <span className={`text-3xl font-bold font-mono ${result.netWorthDetails.change >= 0 ? 'text-emerald-400' : 'text-red-500'}`}>
                                        {result.netWorthDetails.changePercent.toFixed(2)}%
                                    </span>
                                    <span className={`text-sm block ${result.netWorthDetails.change >= 0 ? 'text-green-800' : 'text-red-800'}`}>
                                        (${new Intl.NumberFormat('en-US').format(result.netWorthDetails.change)})
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {!selectedScenario && (
                <div className="h-40 flex flex-col items-center justify-center text-zinc-400 border border-dashed border-zinc-800 rounded-xl gap-2">
                    <span className="text-base font-semibold text-zinc-400">¿Qué pasaría si mañana fuera 2008?</span>
                    <p className="text-xs text-zinc-400">Elegí un escenario arriba y ve el impacto en tu patrimonio.</p>
                </div>
            )}
        </div>
    )
}
