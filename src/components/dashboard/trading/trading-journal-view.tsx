'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChartCandlestick, Upload, Loader2, RotateCcw, TrendingUp, TrendingDown, Zap, Clock, Target, BarChart3, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { TradingKPIs } from './trading-kpis'
import { TradingCharts } from './trading-charts'
import { TradingTable } from './trading-table'
import type { CompletedTrade, TradeStats, TradeAdvStats } from '@/app/api/trading/analyze/route'

type AnalysisResult = {
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
}

const PLACEHOLDER = `Ejemplo — pegá los datos de tu plataforma de trading:

2026-05-14 11:09:01
CRCL
Vender
10X
1,182.32  USDT
119.79
+9.7713  USDT
+8.33%
0.0000  USDT

2026-05-14 11:06:37
CRCL
Comprar
10X
1,087.85  USDT
118.80
0.0000  USDT
0.00%
0.0000  USDT`

export function TradingJournalView() {
    const [rawData, setRawData] = useState('')
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [isPending, startTransition] = useTransition()

    const analyze = () => {
        if (!rawData.trim()) { toast.error('Pegá datos antes de analizar.'); return }
        startTransition(async () => {
            try {
                const res = await fetch('/api/trading/analyze', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tradingData: rawData }),
                })
                const json = await res.json()
                if (!json.success) throw new Error(json.error)
                setResult(json.data)
                toast.success(`${json.data.trades.length} operaciones analizadas`)
            } catch (e) {
                toast.error(e instanceof Error ? e.message : 'Error al analizar')
            }
        })
    }

    const reset = () => { setResult(null); setRawData('') }

    return (
        <div className="min-h-screen w-full">
            {/* Page Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2.5 rounded-xl bg-violet-500/15 border border-violet-500/25 shadow-[0_0_20px_rgba(139,92,246,0.15)]">
                        <ChartCandlestick className="w-5 h-5 text-violet-400" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-white tracking-tight">Trading Journal</h1>
                        <p className="text-xs text-zinc-500 font-medium mt-0.5">Análisis profundo de tu historial de operaciones</p>
                    </div>
                </div>
                <div className="h-px bg-gradient-to-r from-violet-500/20 via-white/[0.06] to-transparent mt-4" />
            </div>

            <AnimatePresence mode="wait">
                {!result ? (
                    /* ── Input State ── */
                    <motion.div
                        key="input"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3 }}
                        className="max-w-3xl"
                    >
                        {/* How it works */}
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            {[
                                { icon: Upload, label: 'Pegá', desc: 'Copia el historial de tu plataforma', color: 'violet' },
                                { icon: Zap, label: 'Analizá', desc: 'Procesamos y emparejamos tus operaciones', color: 'amber' },
                                { icon: BarChart3, label: 'Aprendé', desc: '12+ métricas y gráficos detallados', color: 'emerald' },
                            ].map(({ icon: Icon, label, desc, color }) => (
                                <div key={label} className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex flex-col gap-2">
                                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-${color}-500/10 border border-${color}-500/20`}>
                                        <Icon className={`w-4 h-4 text-${color}-400`} />
                                    </div>
                                    <p className="text-sm font-bold text-white">{label}</p>
                                    <p className="text-[11px] text-zinc-500 leading-relaxed">{desc}</p>
                                </div>
                            ))}
                        </div>

                        {/* Textarea */}
                        <div className="bg-[#0A0A0B] border border-white/[0.06] rounded-2xl overflow-hidden shadow-2xl">
                            <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/[0.05] bg-white/[0.02]">
                                <div className="flex gap-1.5">
                                    <span className="w-3 h-3 rounded-full bg-red-500/50 border border-red-500/20" />
                                    <span className="w-3 h-3 rounded-full bg-amber-500/50 border border-amber-500/20" />
                                    <span className="w-3 h-3 rounded-full bg-emerald-500/50 border border-emerald-500/20" />
                                </div>
                                <span className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest">historial de operaciones</span>
                            </div>
                            <textarea
                                className="w-full bg-transparent p-5 text-sm font-mono text-zinc-300 placeholder:text-zinc-700 outline-none resize-none leading-relaxed h-72"
                                placeholder={PLACEHOLDER}
                                value={rawData}
                                onChange={e => setRawData(e.target.value)}
                            />
                            <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.05] bg-white/[0.02]">
                                <span className="text-[10px] text-zinc-600 font-mono">
                                    {rawData.trim() ? `${rawData.split('\n').filter(Boolean).length} líneas` : 'Vacío'}
                                </span>
                                <button
                                    onClick={analyze}
                                    disabled={isPending || !rawData.trim()}
                                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-500 text-white text-sm font-bold hover:bg-violet-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:shadow-[0_0_25px_rgba(139,92,246,0.45)]"
                                >
                                    {isPending ? (
                                        <><Loader2 className="w-4 h-4 animate-spin" /> Analizando...</>
                                    ) : (
                                        <><ChartCandlestick className="w-4 h-4" /> Analizar Journal</>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Format note */}
                        <div className="mt-4 flex gap-3 p-4 rounded-xl bg-amber-500/[0.05] border border-amber-500/15">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-zinc-400 leading-relaxed">
                                Soporta datos de BingX, Binance Futures y similares en español. El formato debe incluir
                                fecha, activo, acción (Comprar/Vender/Abrir Long/Short), apalancamiento, capital y PnL.
                                Copiá directamente del historial de tu plataforma.
                            </p>
                        </div>
                    </motion.div>
                ) : (
                    /* ── Results State ── */
                    <motion.div
                        key="results"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35 }}
                        className="space-y-6"
                    >
                        {/* Results header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-bold">
                                    {result.trades.length} operaciones
                                </div>
                                <span className="text-[11px] text-zinc-500">
                                    {new Date(result.trades[0].date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    {' — '}
                                    {new Date(result.trades[result.trades.length - 1].closeDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                            </div>
                            <button
                                onClick={reset}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800/60 border border-zinc-700/50 text-zinc-400 text-xs font-bold hover:text-white hover:border-zinc-600 transition-all"
                            >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Nuevo análisis
                            </button>
                        </div>

                        <TradingKPIs stats={result.stats} advStats={result.advStats} />
                        <TradingCharts trades={result.trades} stats={result.stats} advStats={result.advStats} />
                        <TradingTable trades={result.trades} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
