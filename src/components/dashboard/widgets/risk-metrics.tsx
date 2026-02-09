
'use client'

import { Activity, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react'

interface RiskData {
    sharpe: number
    volatility: number
    maxDrawdown: number
    totalReturn: number
}

interface RiskMetricsProps {
    data: {
        portfolio: RiskData
        benchmark: RiskData
    }
}

export function RiskMetrics({ data }: RiskMetricsProps) {
    const { portfolio, benchmark } = data

    // Calculate Alpha (Diff in total return)
    const alpha = portfolio.totalReturn - benchmark.totalReturn

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* ALPHA */}
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" /> Alpha (vs SPY)
                </span>
                <span className={`text-2xl font-bold ${alpha >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {alpha > 0 ? '+' : ''}{alpha.toFixed(2)}%
                </span>
                <span className="text-xs text-zinc-600">Retorno excedente</span>
            </div>

            {/* SHARPE */}
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Sharpe Ratio
                </span>
                <span className={`text-2xl font-bold ${portfolio.sharpe > 1 ? 'text-green-400' : portfolio.sharpe > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {portfolio.sharpe.toFixed(2)}
                </span>
                <span className="text-xs text-zinc-600">
                    {portfolio.sharpe > 1 ? 'Excelente' : 'Mejorable'} (Bmk: {benchmark.sharpe.toFixed(2)})
                </span>
            </div>

            {/* VOLATILITY */}
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <Activity className="w-3 h-3" /> Volatilidad
                </span>
                <span className="text-2xl font-bold text-white">
                    {portfolio.volatility.toFixed(1)}%
                </span>
                <span className="text-xs text-zinc-600">
                    Anualizada (Bmk: {benchmark.volatility.toFixed(1)}%)
                </span>
            </div>

            {/* DRAWDOWN */}
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Max. Drawdown
                </span>
                <span className="text-2xl font-bold text-red-400">
                    -{portfolio.maxDrawdown.toFixed(1)}%
                </span>
                <span className="text-xs text-zinc-600">
                    Peor caída teórica
                </span>
            </div>
        </div>
    )
}
