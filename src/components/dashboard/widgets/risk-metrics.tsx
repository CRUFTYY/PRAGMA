
'use client'

import { Activity, TrendingUp, AlertTriangle, ShieldCheck, Info } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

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
        <TooltipProvider>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* ALPHA */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button" className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-help hover:text-zinc-300 transition-colors bg-transparent border-none p-0">
                                <TrendingUp className="w-3 h-3" /> Alpha (vs SPY) <Info className="w-3 h-3 ml-auto opacity-50" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[200px] bg-zinc-900 border-zinc-800 text-zinc-300 text-xs">
                            <p>Rendimiento extra obtenido por encima del mercado (S&P 500). Un valor positivo indica que le ganaste al mercado.</p>
                        </TooltipContent>
                    </Tooltip>
                    <span className={`text-2xl font-bold ${alpha >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {alpha > 0 ? '+' : ''}{alpha.toFixed(2)}%
                    </span>
                    <span className="text-xs text-zinc-600">Retorno excedente</span>
                </div>

                {/* SHARPE */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button" className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-help hover:text-zinc-300 transition-colors bg-transparent border-none p-0">
                                <ShieldCheck className="w-3 h-3" /> Sharpe Ratio <Info className="w-3 h-3 ml-auto opacity-50" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[200px] bg-zinc-900 border-zinc-800 text-zinc-300 text-xs">
                            <p>Eficiencia de tu inversión. Mide cuánto ganaste por cada unidad de riesgo asumida. Mayor a 1 es considerado excelente.</p>
                        </TooltipContent>
                    </Tooltip>
                    <span className={`text-2xl font-bold ${portfolio.sharpe > 1 ? 'text-green-400' : portfolio.sharpe > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {portfolio.sharpe.toFixed(2)}
                    </span>
                    <span className="text-xs text-zinc-600">
                        {portfolio.sharpe > 1 ? 'Excelente' : 'Mejorable'} (S&P 500: {benchmark.sharpe.toFixed(2)})
                    </span>
                </div>

                {/* VOLATILITY */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button" className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-help hover:text-zinc-300 transition-colors bg-transparent border-none p-0">
                                <Activity className="w-3 h-3" /> Volatilidad <Info className="w-3 h-3 ml-auto opacity-50" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[200px] bg-zinc-900 border-zinc-800 text-zinc-300 text-xs">
                            <p>Qué tan bruscamente cambia el valor de tu portafolio. Un valor alto implica mayor riesgo e incertidumbre diaria.</p>
                        </TooltipContent>
                    </Tooltip>
                    <span className="text-2xl font-bold text-white">
                        {portfolio.volatility.toFixed(1)}%
                    </span>
                    <span className="text-xs text-zinc-600">
                        Anualizada (S&P 500: {benchmark.volatility.toFixed(1)}%)
                    </span>
                </div>

                {/* DRAWDOWN */}
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl flex flex-col gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button type="button" className="text-zinc-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-help hover:text-zinc-300 transition-colors bg-transparent border-none p-0">
                                <AlertTriangle className="w-3 h-3" /> Max. Drawdown <Info className="w-3 h-3 ml-auto opacity-50" />
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[200px] bg-zinc-900 border-zinc-800 text-zinc-300 text-xs">
                            <p>La caída máxima histórica desde un punto alto. Representa el "peor escenario" de pérdida que hubieras sufrido en el último año.</p>
                        </TooltipContent>
                    </Tooltip>
                    <span className="text-2xl font-bold text-red-400">
                        -{portfolio.maxDrawdown.toFixed(1)}%
                    </span>
                    <span className="text-xs text-zinc-600">
                        Peor caída teórica
                    </span>
                </div>
            </div>
        </TooltipProvider>
    )
}
