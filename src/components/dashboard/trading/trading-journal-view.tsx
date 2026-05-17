'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Loader2, RotateCcw, Save, Plus, Trash2, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { TradingKPIs } from './trading-kpis'
import { TradingCharts } from './trading-charts'
import { TradingTable } from './trading-table'
import {
    listSessionsAction, saveSessionAction, loadSessionAction,
    deleteSessionAction, appendToSessionAction,
    type SessionSummary, type SessionFull,
} from '@/app/dashboard/trading/sessions-actions'
import type { CompletedTrade, TradeStats, TradeAdvStats } from '@/lib/trading-analyzer'

type AnalysisResult = { trades: CompletedTrade[]; stats: TradeStats; advStats: TradeAdvStats }

function pnlColor(n: number) { return n >= 0 ? 'text-emerald-400' : 'text-red-400' }
function fmtPnl(n: number) { return `${n >= 0 ? '+' : ''}$${Math.abs(n).toFixed(2)}` }

export function TradingJournalView() {
    const [rawData, setRawData] = useState('')
    const [result, setResult] = useState<AnalysisResult | null>(null)
    const [activeSession, setActiveSession] = useState<SessionFull | null>(null)
    const [sessions, setSessions] = useState<SessionSummary[]>([])
    const [sessionName, setSessionName] = useState('')
    const [showSaveInput, setShowSaveInput] = useState(false)
    const [showAppend, setShowAppend] = useState(false)
    const [appendData, setAppendData] = useState('')
    const [isPending, startTransition] = useTransition()
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    useEffect(() => {
        listSessionsAction().then(setSessions)
    }, [])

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
                setActiveSession(null)
                toast.success(`${json.data.trades.length} operaciones analizadas`)
            } catch (e) { toast.error(e instanceof Error ? e.message : 'Error al analizar') }
        })
    }

    const saveSession = () => {
        if (!result) return
        const name = sessionName.trim() || autoName(result)
        startTransition(async () => {
            const res = await saveSessionAction({ name, trades: result.trades, stats: result.stats, advStats: result.advStats })
            if ('error' in res) { toast.error(res.error); return }
            toast.success(`Sesión "${name}" guardada`)
            setShowSaveInput(false)
            setSessionName('')
            const updated = await listSessionsAction()
            setSessions(updated)
        })
    }

    const loadSession = (id: string) => {
        startTransition(async () => {
            const s = await loadSessionAction(id)
            if (!s) { toast.error('No se pudo cargar la sesión'); return }
            setActiveSession(s)
            setResult({ trades: s.trades, stats: s.stats, advStats: s.advStats })
            setRawData('')
        })
    }

    const deleteSession = (id: string, name: string) => {
        startTransition(async () => {
            await deleteSessionAction(id)
            toast.success(`Sesión "${name}" eliminada`)
            setSessions(prev => prev.filter(s => s.id !== id))
            if (activeSession?.id === id) { setActiveSession(null); setResult(null) }
        })
    }

    const doAppend = () => {
        if (!activeSession || !appendData.trim()) return
        startTransition(async () => {
            const res = await appendToSessionAction({ sessionId: activeSession.id, rawData: appendData })
            if ('error' in res) { toast.error(res.error); return }
            setResult({ trades: res.trades, stats: res.stats, advStats: res.advStats })
            setActiveSession(res)
            setSessions(prev => prev.map(s => s.id === res.id ? { ...s, total_pnl: res.total_pnl, trades_count: res.trades_count, updated_at: res.updated_at } : s))
            setAppendData('')
            setShowAppend(false)
            toast.success(`${res.trades_count} operaciones en total`)
        })
    }

    const reset = () => { setResult(null); setRawData(''); setActiveSession(null); setShowSaveInput(false); setShowAppend(false) }

    return (
        <div className="min-h-screen w-full space-y-8">
            {/* Header — stripped down, editorial */}
            <div>
                <p className="text-[9px] tracking-[0.3em] uppercase font-bold text-zinc-600 mb-1">Herramientas · Análisis</p>
                <h1 className="text-[28px] font-black text-white tracking-tight leading-none">Trading Journal</h1>
                <p className="text-xs text-zinc-500 mt-1">Pegá tu historial, analizá operaciones, guardá sesiones.</p>
                <div className="h-px bg-white/[0.05] mt-5" />
            </div>

            <AnimatePresence mode="wait">
                {!result ? (
                    <motion.div
                        key="input"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6"
                    >
                        {/* Input area */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-[9px] uppercase tracking-[0.25em] font-bold text-zinc-500">Datos de operaciones</label>
                                <span className="text-[10px] font-mono text-zinc-700">
                                    {rawData.trim() ? `${rawData.split('\n').filter(Boolean).length} líneas` : 'vacío'}
                                </span>
                            </div>

                            <textarea
                                ref={textareaRef}
                                value={rawData}
                                onChange={e => setRawData(e.target.value)}
                                placeholder={"2026-05-14 11:09:01\nCRCL\nVender\n10X\n1,182.32  USDT\n119.79\n+9.7713  USDT\n+8.33%\n..."}
                                className="w-full h-64 bg-[#080808] border border-white/[0.07] rounded-xl p-4 font-mono text-sm text-zinc-300 placeholder:text-zinc-800 outline-none resize-none focus:border-white/[0.14] transition-colors leading-relaxed"
                            />

                            <div className="flex items-center justify-between">
                                <p className="text-[10px] text-zinc-700 leading-relaxed max-w-sm">
                                    Formato: BingX / Binance Futures en español. Copiá directamente del historial.
                                </p>
                                <button
                                    onClick={analyze}
                                    disabled={isPending || !rawData.trim()}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-xs font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                                    {isPending ? 'Analizando' : 'Analizar'}
                                </button>
                            </div>
                        </div>

                        {/* Sessions sidebar */}
                        <div className="space-y-3">
                            <p className="text-[9px] uppercase tracking-[0.25em] font-bold text-zinc-500">Sesiones guardadas</p>
                            {sessions.length === 0 ? (
                                <div className="border border-dashed border-white/[0.06] rounded-xl p-6 text-center">
                                    <p className="text-[11px] text-zinc-700">Sin sesiones aún.<br />Analizá y guardá para acceder después.</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {sessions.map(s => (
                                        <div
                                            key={s.id}
                                            className="group flex items-center gap-3 px-3 py-2.5 rounded-lg border border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.08] transition-all cursor-pointer"
                                            onClick={() => loadSession(s.id)}
                                        >
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold text-white truncate">{s.name}</p>
                                                <p className="text-[10px] text-zinc-600 font-mono mt-0.5">
                                                    {s.trades_count} ops · {new Date(s.updated_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                                                </p>
                                            </div>
                                            <span className={`text-[11px] font-black font-mono tabular-nums shrink-0 ${pnlColor(s.total_pnl)}`}>
                                                {fmtPnl(s.total_pnl)}
                                            </span>
                                            <button
                                                onClick={e => { e.stopPropagation(); deleteSession(s.id, s.name) }}
                                                className="opacity-0 group-hover:opacity-100 p-1 rounded text-zinc-600 hover:text-red-400 transition-all"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="results"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="space-y-6"
                    >
                        {/* Results toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 flex-wrap">
                                {activeSession && (
                                    <span className="text-[10px] font-bold text-zinc-400 border border-white/[0.07] px-2.5 py-1 rounded-md">
                                        {activeSession.name}
                                    </span>
                                )}
                                <span className="text-[10px] text-zinc-600 font-mono">
                                    {result.trades.length} ops ·{' '}
                                    {new Date(result.trades[0].date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    {' – '}
                                    {new Date(result.trades[result.trades.length - 1].closeDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                {activeSession && (
                                    <button
                                        onClick={() => setShowAppend(v => !v)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold border border-white/[0.08] text-zinc-400 rounded-lg hover:text-white hover:border-white/[0.15] transition-all"
                                    >
                                        <Plus className="w-3 h-3" />
                                        Agregar operaciones
                                    </button>
                                )}
                                {!activeSession && (
                                    <button
                                        onClick={() => setShowSaveInput(v => !v)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold border border-white/[0.08] text-zinc-400 rounded-lg hover:text-white hover:border-white/[0.15] transition-all"
                                    >
                                        <Save className="w-3 h-3" />
                                        Guardar sesión
                                    </button>
                                )}
                                <button
                                    onClick={reset}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold border border-white/[0.08] text-zinc-400 rounded-lg hover:text-white hover:border-white/[0.15] transition-all"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Nuevo
                                </button>
                            </div>
                        </div>

                        {/* Save input */}
                        <AnimatePresence>
                            {showSaveInput && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="flex gap-2 pb-2">
                                        <input
                                            autoFocus
                                            value={sessionName}
                                            onChange={e => setSessionName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && saveSession()}
                                            placeholder={autoName(result)}
                                            className="flex-1 bg-[#080808] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-700 outline-none focus:border-white/[0.18] transition-colors font-mono"
                                        />
                                        <button
                                            onClick={saveSession}
                                            disabled={isPending}
                                            className="px-4 py-2 bg-white text-black text-xs font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 disabled:opacity-40 transition-all"
                                        >
                                            {isPending ? '...' : 'Guardar'}
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Append input */}
                        <AnimatePresence>
                            {showAppend && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="space-y-2 pb-2 p-4 border border-white/[0.06] rounded-xl bg-white/[0.01]">
                                        <p className="text-[9px] uppercase tracking-[0.25em] font-bold text-zinc-500">Nuevas operaciones para agregar</p>
                                        <textarea
                                            value={appendData}
                                            onChange={e => setAppendData(e.target.value)}
                                            placeholder="Pegá las nuevas operaciones..."
                                            className="w-full h-32 bg-[#080808] border border-white/[0.07] rounded-lg p-3 font-mono text-sm text-zinc-300 placeholder:text-zinc-800 outline-none resize-none focus:border-white/[0.14] transition-colors"
                                        />
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => setShowAppend(false)} className="px-3 py-1.5 text-[10px] font-bold text-zinc-500 hover:text-white transition-colors">Cancelar</button>
                                            <button
                                                onClick={doAppend}
                                                disabled={isPending || !appendData.trim()}
                                                className="px-4 py-1.5 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 disabled:opacity-40 transition-all"
                                            >
                                                {isPending ? '...' : 'Agregar'}
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <TradingKPIs stats={result.stats} advStats={result.advStats} />
                        <TradingCharts trades={result.trades} stats={result.stats} advStats={result.advStats} />
                        <TradingTable trades={result.trades} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function autoName(result: AnalysisResult): string {
    if (!result.trades.length) return 'Sesión'
    const from = new Date(result.trades[0].date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
    const to   = new Date(result.trades[result.trades.length - 1].closeDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
    return `${from} – ${to} · ${result.trades.length} ops`
}
