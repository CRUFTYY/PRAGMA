
'use client'

import { useState, memo } from 'react'
import { SerializedAssetPosition } from '@/lib/finance'
import { WealthProjection } from '@/components/dashboard/simulations/wealth-projection'
import { StressTest } from '@/components/dashboard/simulations/stress-test'
import { Zap, Clock, Activity } from 'lucide-react'

interface SimulationPanelProps {
    positions: SerializedAssetPosition[]
    netWorth: number
    currency?: 'USD' | 'ARS'
    isWidget?: boolean
}

type Tab = 'WEALTH' | 'STRESS'

export const SimulationPanel = memo(function SimulationPanel({ positions, netWorth, currency = 'USD', isWidget = false }: SimulationPanelProps) {
    const [activeTab, setActiveTab] = useState<Tab>('WEALTH')

    const containerClass = isWidget
        ? "space-y-6"
        : "space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500"

    return (
        <div className={containerClass}>
            {!isWidget ? (
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-purple-400" />
                        <h2 className="text-xl font-bold text-white">Laboratorio de Simulación</h2>
                    </div>

                    <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800" role="tablist" aria-label="Tipo de simulación">
                        <button
                            onClick={() => setActiveTab('WEALTH')}
                            role="tab"
                            aria-selected={activeTab === 'WEALTH'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${activeTab === 'WEALTH' ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]' : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)]'
                                }`}
                        >
                            <Clock className="w-3 h-3" /> Proyección
                        </button>
                        <button
                            onClick={() => setActiveTab('STRESS')}
                            role="tab"
                            aria-selected={activeTab === 'STRESS'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${activeTab === 'STRESS' ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]' : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)]'
                                }`}
                        >
                            <Activity className="w-3 h-3" /> Stress Test
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex justify-center mb-4">
                    <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800" role="tablist" aria-label="Tipo de simulación">
                        <button
                            onClick={() => setActiveTab('WEALTH')}
                            role="tab"
                            aria-selected={activeTab === 'WEALTH'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${activeTab === 'WEALTH' ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]' : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)]'
                                }`}
                        >
                            <Clock className="w-3 h-3" /> Proyección
                        </button>
                        <button
                            onClick={() => setActiveTab('STRESS')}
                            role="tab"
                            aria-selected={activeTab === 'STRESS'}
                            className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-2 transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] ${activeTab === 'STRESS' ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]' : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)]'
                                }`}
                        >
                            <Activity className="w-3 h-3" /> Stress Test
                        </button>
                    </div>
                </div>
            )}

            <div className={`${isWidget ? 'bg-transparent border-0 p-0' : 'bg-zinc-900/30 border border-zinc-800 rounded-xl p-6 relative overflow-hidden'}`}>
                {/* Decoration Only if NOT widget (WidgetCard has its own style) or maybe keep it but subtle? */}
                {!isWidget && <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -z-10 pointer-events-none"></div>}

                {activeTab === 'WEALTH' ? (
                    <div className="animate-in fade-in zoom-in-95 duration-300">
                        {!isWidget && (
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-white">Máquina del Tiempo</h3>
                                <p className="text-sm text-zinc-500">Proyecta el crecimiento de tu patrimonio actual ({currency === 'ARS' ? 'ARS ' : '$'}{new Intl.NumberFormat('en-US').format(netWorth)}) mediante interés compuesto.</p>
                            </div>
                        )}
                        <WealthProjection initialWealth={netWorth} currency={currency} />
                    </div>
                ) : (
                    <div className="animate-in fade-in zoom-in-95 duration-300">
                        {!isWidget && (
                            <div className="mb-6">
                                <h3 className="text-lg font-bold text-white">Simulador de Crisis</h3>
                                <p className="text-sm text-zinc-500">Somete tu portafolio actual a condiciones extremas históricas.</p>
                            </div>
                        )}
                        <StressTest positions={positions} />
                    </div>
                )}
            </div>
        </div>
    )
})
