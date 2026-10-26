'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { Loader2, RotateCcw, Save, Plus, Trash2, AlertTriangle, CheckCircle2, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { TradingKPIs } from './trading-kpis'
import { TradingCharts } from './trading-charts'
import { TradingTable } from './trading-table'
import {
    listSessionsAction, saveSessionAction, loadSessionAction,
    deleteSessionAction, appendToSessionAction, previewAppendAction,
    type SessionSummary, type SessionFull, type AppendPreview,
} from '@/app/dashboard/trading/sessions-actions'
import type { CompletedTrade, TradeStats, TradeAdvStats, SerializableRawTx } from '@/lib/trading-analyzer'

type AnalysisResult = {
    trades: CompletedTrade[]
    stats: TradeStats
    advStats: TradeAdvStats
    pendingOpeners: SerializableRawTx[]
}

/** Estado inicial para la demo de /dashmock: evita pedir sesiones al servidor. */
export type TradingJournalDemo = {
    rawData: string
    result: AnalysisResult
    sessions: SessionSummary[]
}

function pnlColor(n: number) { return n >= 0 ? 'text-emerald-400' : 'text-red-400' }
function fmtPnl(n: number) { return `${n >= 0 ? '+' : ''}$${Math.abs(n).toFixed(2)}` }

export function TradingJournalView({ demo }: { demo?: TradingJournalDemo } = {}) {
    const [rawData, setRawData]       = useState(demo?.rawData ?? '')
    const [result, setResult]         = useState<AnalysisResult | null>(demo?.result ?? null)
    const [activeSession, setActiveSession] = useState<SessionFull | null>(null)
    const [sessions, setSessions]     = useState<SessionSummary[]>(demo?.sessions ?? [])
    const [sessionName, setSessionName] = useState('')
    const [showSaveInput, setShowSaveInput] = useState(false)
    const [showAppend, setShowAppend] = useState(false)
    const [appendData, setAppendData] = useState('')
    const [appendPreview, setAppendPreview] = useState<AppendPreview | null>(null)
    const [appendError, setAppendError] = useState<string | null>(null)
    const [analyzeLoading, setAnalyzeLoading] = useState(false)
    const [previewLoading, setPreviewLoading] = useState(false)
    const [appendLoading, setAppendLoading] = useState(false)
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => { if (!demo) listSessionsAction().then(setSessions) }, [demo])

    // Auto-preview as user types in the append box
    useEffect(() => {
        if (!showAppend || !activeSession || !appendData.trim()) {
            setAppendPreview(null)
            setAppendError(null)
            return
        }
        if (debounceRef.current) clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(async () => {
            setPreviewLoading(true)
            setAppendError(null)
            try {
                const preview = await previewAppendAction({ sessionId: activeSession.id, rawData: appendData })
                setAppendPreview(preview)
                if (preview.error) setAppendError(preview.error)
            } catch (e) {
                setAppendError(e instanceof Error ? e.message : 'Error al previsualizar')
            } finally {
                setPreviewLoading(false)
            }
        }, 800)
        return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
    }, [appendData, activeSession, showAppend])

    // ── Analyze ───────────────────────────────────────────────────────────────
    const analyze = async () => {
        if (!rawData.trim()) { toast.error('Pegá datos antes de analizar.'); return }
        setAnalyzeLoading(true)
        try {
            const res = await fetch('/api/trading/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tradingData: rawData }),
            })
            const json = await res.json()
            if (!json.success) throw new Error(json.error)
            setResult({ ...json.data, pendingOpeners: json.data.pendingOpeners ?? [] })
            setActiveSession(null)
            const po = (json.data.pendingOpeners ?? []).length
            toast.success(
                `${json.data.trades.length} operaciones analizadas` +
                (po > 0 ? ` · ${po} posición${po > 1 ? 'es' : ''} abierta${po > 1 ? 's' : ''} pendiente${po > 1 ? 's' : ''}` : '')
            )
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Error al analizar')
        } finally {
            setAnalyzeLoading(false)
        }
    }

    // ── Save ──────────────────────────────────────────────────────────────────
    const saveSession = async () => {
        if (!result) return
        const name = sessionName.trim() || autoName(result)
        const res = await saveSessionAction({
            name,
            trades: result.trades,
            stats: result.stats,
            advStats: result.advStats,
            pendingOpeners: result.pendingOpeners,
        })
        if ('error' in res) { toast.error(res.error); return }
        setActiveSession(res)
        setShowSaveInput(false)
        setSessionName('')
        toast.success(`"${name}" guardada`)
        listSessionsAction().then(setSessions)
    }

    // ── Load ──────────────────────────────────────────────────────────────────
    const loadSession = async (id: string) => {
        const s = await loadSessionAction(id)
        if (!s) { toast.error('No se pudo cargar la sesión'); return }
        setActiveSession(s)
        setResult({ trades: s.trades, stats: s.stats, advStats: s.advStats, pendingOpeners: s.pendingOpeners })
        setRawData('')
        setShowSaveInput(false)
        setShowAppend(false)
        setAppendData('')
        setAppendPreview(null)
        setAppendError(null)
    }

    // ── Delete ────────────────────────────────────────────────────────────────
    const deleteSession = async (id: string, name: string) => {
        await deleteSessionAction(id)
        toast.success(`"${name}" eliminada`)
        setSessions(prev => prev.filter(s => s.id !== id))
        if (activeSession?.id === id) { setActiveSession(null); setResult(null) }
    }

    // ── Append ────────────────────────────────────────────────────────────────
    const doAppend = async () => {
        if (!activeSession) { toast.error('Sin sesión activa'); return }
        if (!appendData.trim()) { toast.error('Pegá datos primero'); return }
        setAppendLoading(true)
        setAppendError(null)
        try {
            const res = await appendToSessionAction({ sessionId: activeSession.id, rawData: appendData })
            if ('error' in res) {
                setAppendError(res.error)
                return
            }
            const prev = activeSession.trades_count
            const added = res.trades_count - prev
            setResult({ trades: res.trades, stats: res.stats, advStats: res.advStats, pendingOpeners: res.pendingOpeners })
            setActiveSession(res)
            setSessions(prev2 => prev2.map(s => s.id === res.id
                ? { ...s, total_pnl: res.total_pnl, trades_count: res.trades_count, updated_at: res.updated_at }
                : s
            ))
            setAppendData('')
            setShowAppend(false)
            setAppendPreview(null)
            setAppendError(null)
            toast.success(`+${added} operación${added !== 1 ? 'es' : ''} agregada${added !== 1 ? 's' : ''} · Total: ${res.trades_count}`)
        } catch (e) {
            setAppendError(e instanceof Error ? e.message : 'Error inesperado')
        } finally {
            setAppendLoading(false)
        }
    }

    const reset = () => {
        setResult(null); setRawData(''); setActiveSession(null)
        setShowSaveInput(false); setShowAppend(false)
        setAppendData(''); setAppendPreview(null); setAppendError(null)
    }

    const loading = analyzeLoading || appendLoading

    return (
        <div className="min-h-screen w-full space-y-8">
            <div>
                <p className="text-micro tracking-[0.3em] uppercase font-bold text-zinc-500 mb-1">Herramientas · Análisis</p>
                <h1 className="text-[28px] font-black text-white tracking-tight leading-none">Trading Journal</h1>
                <p className="text-xs text-zinc-500 mt-1">Pegá tu historial, analizá operaciones, guardá sesiones.</p>
                <div className="h-px bg-white/[0.05] mt-5" />
            </div>

            <AnimatePresence mode="popLayout">
                {!result ? (
                    <m.div
                        key="input"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6"
                    >
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <label className="text-micro uppercase tracking-[0.25em] font-bold text-zinc-500">Datos de operaciones</label>
                                <span className="text-micro font-mono text-zinc-500">
                                    {rawData.trim() ? `${rawData.split('\n').filter(Boolean).length} líneas` : 'vacío'}
                                </span>
                            </div>
                            <textarea
                                value={rawData}
                                onChange={e => setRawData(e.target.value)}
                                placeholder={"2026-05-14 11:09:01\nCRCL\nVender\n10X\n1,182.32  USDT\n119.79\n+9.7713  USDT\n+8.33%\n…"}
                                className="w-full h-64 bg-surface border border-white/[0.07] rounded-xl p-4 font-mono text-sm text-zinc-300 placeholder:text-zinc-800 outline-none resize-none focus:border-white/[0.14] transition-colors leading-relaxed"
                            />
                            <div className="flex items-center justify-between gap-4">
                                <p className="text-micro text-zinc-500 leading-relaxed">
                                    Formato BingX / Binance Futures en español. Incluir apertura y cierre de cada operación.
                                </p>
                                <button
                                    onClick={analyze}
                                    disabled={analyzeLoading || !rawData.trim()}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-black text-xs font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 disabled:opacity-30 transition shrink-0"
                                >
                                    {analyzeLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                    {analyzeLoading ? 'Analizando' : 'Analizar'}
                                </button>
                            </div>
                        </div>

                        {/* Sessions sidebar */}
                        <div className="space-y-3">
                            <p className="text-micro uppercase tracking-[0.25em] font-bold text-zinc-500">Sesiones guardadas</p>
                            {sessions.length === 0 ? (
                                <div className="border border-dashed border-white/[0.06] rounded-xl p-6 text-center">
                                    <p className="text-micro text-zinc-500">Sin sesiones.<br />Analizá y guardá para acceder después.</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {sessions.map(s => (
                                        <div
                                            key={s.id}
                                            onClick={() => loadSession(s.id)}
                                            className="group flex items-center gap-3 px-3 py-2.5 rounded-lg border border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04] hover:border-white/[0.08] transition cursor-pointer"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-semibold text-white truncate">{s.name}</p>
                                                <p className="text-micro text-zinc-500 font-mono mt-0.5">
                                                    {s.trades_count} ops · {new Date(s.updated_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                                                </p>
                                            </div>
                                            <span className={`text-micro font-black font-mono tabular-nums shrink-0 ${pnlColor(s.total_pnl)}`}>
                                                {fmtPnl(s.total_pnl)}
                                            </span>
                                            <button aria-label="Eliminar"
                                                onClick={e => { e.stopPropagation(); deleteSession(s.id, s.name) }}
                                                className="touch-target opacity-0 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 p-1 rounded text-zinc-500 hover:text-red-400 transition"
                                            >
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </m.div>
                ) : (
                    <m.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

                        {/* Toolbar */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 flex-wrap">
                                {activeSession && (
                                    <span className="text-micro font-bold text-zinc-400 border border-white/[0.07] px-2.5 py-1 rounded-md">
                                        {activeSession.name}
                                    </span>
                                )}
                                <span className="text-micro text-zinc-500 font-mono">
                                    {result.trades.length} ops ·{' '}
                                    {new Date(result.trades[0].date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                    {' – '}
                                    {new Date(result.trades[result.trades.length - 1].closeDate).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                                </span>
                                {result.pendingOpeners.length > 0 && (
                                    <span className="text-micro font-bold text-amber-400/80 border border-amber-500/20 bg-amber-500/[0.06] px-2 py-0.5 rounded-full">
                                        {result.pendingOpeners.length} posición{result.pendingOpeners.length > 1 ? 'es' : ''} abierta{result.pendingOpeners.length > 1 ? 's' : ''}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                {activeSession ? (
                                    <button
                                        onClick={() => { setShowAppend(v => !v); setAppendError(null); setAppendPreview(null) }}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-micro font-bold border rounded-lg transition ${showAppend ? 'border-white/[0.15] text-white bg-white/[0.05]' : 'border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.15]'}`}
                                    >
                                        <Plus className="w-3 h-3" />
                                        Agregar operaciones
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => setShowSaveInput(v => !v)}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 text-micro font-bold border rounded-lg transition ${showSaveInput ? 'border-white/[0.15] text-white bg-white/[0.05]' : 'border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.15]'}`}
                                    >
                                        <Save className="w-3 h-3" />
                                        Guardar sesión
                                    </button>
                                )}
                                <button
                                    onClick={reset}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-micro font-bold border border-white/[0.08] text-zinc-400 rounded-lg hover:text-white hover:border-white/[0.15] transition"
                                >
                                    <RotateCcw className="w-3 h-3" />
                                    Nuevo
                                </button>
                            </div>
                        </div>

                        {/* Save input */}
                        <AnimatePresence>
                            {showSaveInput && (
                                <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <div className="flex gap-2 pb-2">
                                        <input
                                            autoFocus
                                            value={sessionName}
                                            onChange={e => setSessionName(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && saveSession()}
                                            placeholder={autoName(result)}
                                            className="flex-1 bg-surface border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-white/[0.18] transition-colors font-mono"
                                        />
                                        <button onClick={saveSession} className="px-4 py-2 bg-white text-black text-xs font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 transition">
                                            Guardar
                                        </button>
                                    </div>
                                </m.div>
                            )}
                        </AnimatePresence>

                        {/* Append panel */}
                        <AnimatePresence>
                            {showAppend && (
                                <m.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                    <div className="p-4 border border-white/[0.06] rounded-xl bg-white/[0.01] space-y-3">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="text-micro uppercase tracking-[0.25em] font-bold text-zinc-500">Agregar operaciones a «{activeSession?.name}»</p>
                                                <p className="text-micro text-zinc-500 mt-0.5">Pegá el historial del nuevo período. La previsualización aparece automáticamente.</p>
                                            </div>
                                            <span className="text-micro font-mono text-zinc-500 shrink-0">
                                                {appendData.trim() ? `${appendData.split('\n').filter(Boolean).length} líneas` : 'vacío'}
                                            </span>
                                        </div>

                                        <textarea
                                            autoFocus
                                            value={appendData}
                                            onChange={e => setAppendData(e.target.value)}
                                            placeholder={"2026-05-21 09:15:00\nBTCUSDT\nCerrar Long\n20X\n…"}
                                            className="w-full h-40 bg-surface border border-white/[0.07] rounded-lg p-3 font-mono text-sm text-zinc-300 placeholder:text-zinc-800 outline-none resize-none focus:border-white/[0.14] transition-colors"
                                        />

                                        {/* Preview result */}
                                        {appendData.trim() && (
                                            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                                                {previewLoading ? (
                                                    <div className="flex items-center gap-2 text-micro text-zinc-500">
                                                        <Loader2 className="w-3 h-3 animate-spin" />
                                                        Analizando datos...
                                                    </div>
                                                ) : appendError ? (
                                                    <div className="flex items-start gap-2">
                                                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                                                        <p className="text-micro text-amber-300 leading-relaxed">{appendError}</p>
                                                    </div>
                                                ) : appendPreview ? (
                                                    <div className="flex items-center gap-4 flex-wrap">
                                                        <div className="flex items-center gap-1.5">
                                                            <Eye className="w-3 h-3 text-zinc-500" />
                                                            <span className="text-micro text-zinc-500">{appendPreview.rawTxCount} transacciones parseadas</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5">
                                                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                                            <span className="text-micro text-emerald-300 font-bold">{appendPreview.newTradeCount} operaciones nuevas</span>
                                                        </div>
                                                        {appendPreview.duplicateCount > 0 && (
                                                            <span className="text-micro text-zinc-500">{appendPreview.duplicateCount} duplicadas (se ignorarán)</span>
                                                        )}
                                                        {appendPreview.pendingOpenerCount > 0 && (
                                                            <span className="text-micro text-amber-500/70">{appendPreview.pendingOpenerCount} posiciones abiertas</span>
                                                        )}
                                                    </div>
                                                ) : null}
                                            </div>
                                        )}

                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => { setShowAppend(false); setAppendData(''); setAppendPreview(null); setAppendError(null) }}
                                                className="px-3 py-1.5 text-micro font-bold text-zinc-500 hover:text-white transition-colors"
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                onClick={doAppend}
                                                disabled={appendLoading || !appendData.trim() || !!appendError || (appendPreview?.newTradeCount === 0)}
                                                className="flex items-center gap-1.5 px-4 py-1.5 bg-white text-black text-micro font-black uppercase tracking-widest rounded-lg hover:bg-zinc-200 disabled:opacity-40 transition"
                                            >
                                                {appendLoading && <Loader2 className="w-3 h-3 animate-spin" />}
                                                {appendLoading ? 'Guardando…' : appendPreview ? `Agregar ${appendPreview.newTradeCount} ops` : 'Agregar'}
                                            </button>
                                        </div>
                                    </div>
                                </m.div>
                            )}
                        </AnimatePresence>

                        <TradingKPIs stats={result.stats} advStats={result.advStats} />
                        <TradingCharts trades={result.trades} stats={result.stats} advStats={result.advStats} />
                        <TradingTable trades={result.trades} />
                    </m.div>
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
