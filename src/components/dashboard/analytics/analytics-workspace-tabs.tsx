'use client'

import { useState, ReactNode } from 'react'

interface AnalyticsWorkspaceTabsProps {
    initialTab: 'riesgo' | 'terminal'
    riskContent: ReactNode
    terminalContent: ReactNode
}

export function AnalyticsWorkspaceTabs({
    initialTab,
    riskContent,
    terminalContent,
}: AnalyticsWorkspaceTabsProps) {
    const [tab, setTab] = useState<'riesgo' | 'terminal'>(initialTab)

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                        Riesgo y Terminal Cuantitativa
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                        Alterná entre el análisis de portafolio completo (simulador, radar y backtesting) y la terminal por ticker.
                    </p>
                </div>

                <div
                    role="tablist"
                    aria-label="Modo de análisis"
                    className="inline-flex rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'riesgo'}
                        onClick={() => setTab('riesgo')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            tab === 'riesgo'
                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                        }`}
                    >
                        Riesgo y Simulador
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'terminal'}
                        onClick={() => setTab('terminal')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            tab === 'terminal'
                                ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                        }`}
                    >
                        Terminal por Activo
                    </button>
                </div>
            </div>

            {tab === 'riesgo' ? riskContent : terminalContent}
        </div>
    )
}
