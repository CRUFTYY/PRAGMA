import { Activity, TrendingUp, AlertTriangle, ShieldCheck, Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { PrivacyMask } from '@/components/ui/privacy-mask'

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
    if (!data || !data.portfolio || !data.benchmark) {
        return (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-20 bg-zinc-900/20 rounded-xl" />
                ))}
            </div>
        )
    }

    const { portfolio, benchmark } = data

    // Calculate Alpha (Diff in total return)
    const alpha = (portfolio.totalReturn || 0) - (benchmark.totalReturn || 0)

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* ALPHA */}
            <div className="bg-[var(--widget-bg)] border border-[var(--widget-border)] p-[var(--card-padding)] rounded-xl flex flex-col gap-1 transition-all duration-[var(--transition-base)] hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:-translate-y-0.5">
                <Popover>
                    <PopoverTrigger asChild>
                        <button type="button" className="text-[var(--text-tertiary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:text-[var(--text-secondary)] transition-colors duration-[var(--transition-base)] bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-sm">
                            <TrendingUp className="w-3 h-3" /> Alpha (vs SPY) <Info className="w-3 h-3 ml-auto opacity-50" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[200px] bg-[var(--widget-bg-hover)] border-[var(--widget-border)] text-[var(--text-secondary)] text-xs p-3">
                        <p>Rendimiento extra obtenido por encima del mercado (S&P 500). Un valor positivo indica que le ganaste al mercado.</p>
                    </PopoverContent>
                </Popover>
                <span className={`text-2xl font-bold ${alpha >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    <PrivacyMask value={`${alpha > 0 ? '+' : ''}${alpha.toFixed(2)}%`} />
                </span>
                <span className="text-xs text-[var(--text-muted)]">Retorno excedente</span>
            </div>

            {/* SHARPE */}
            <div className="bg-[var(--widget-bg)] border border-[var(--widget-border)] p-[var(--card-padding)] rounded-xl flex flex-col gap-1 transition-all duration-[var(--transition-base)] hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:-translate-y-0.5">
                <Popover>
                    <PopoverTrigger asChild>
                        <button type="button" className="text-[var(--text-tertiary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:text-[var(--text-secondary)] transition-colors duration-[var(--transition-base)] bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-sm">
                            <ShieldCheck className="w-3 h-3" /> Sharpe Ratio <Info className="w-3 h-3 ml-auto opacity-50" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[200px] bg-[var(--widget-bg-hover)] border-[var(--widget-border)] text-[var(--text-secondary)] text-xs p-3">
                        <p>Eficiencia de tu inversión. Mide cuánto ganaste por cada unidad de riesgo asumida. Mayor a 1 es considerado excelente.</p>
                    </PopoverContent>
                </Popover>
                <span className={`text-2xl font-bold ${portfolio.sharpe > 1 ? 'text-emerald-400' : portfolio.sharpe > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                    <PrivacyMask value={(portfolio.sharpe || 0).toFixed(2)} />
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                    {portfolio.sharpe > 1 ? 'Excelente' : 'Mejorable'} <PrivacyMask value={`(S&P 500: ${(benchmark.sharpe || 0).toFixed(2)})`} />
                </span>
            </div>

            {/* VOLATILITY */}
            <div className="bg-[var(--widget-bg)] border border-[var(--widget-border)] p-[var(--card-padding)] rounded-xl flex flex-col gap-1 transition-all duration-[var(--transition-base)] hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:-translate-y-0.5">
                <Popover>
                    <PopoverTrigger asChild>
                        <button type="button" className="text-[var(--text-tertiary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:text-[var(--text-secondary)] transition-colors duration-[var(--transition-base)] bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-sm">
                            <Activity className="w-3 h-3" /> Volatilidad <Info className="w-3 h-3 ml-auto opacity-50" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[200px] bg-[var(--widget-bg-hover)] border-[var(--widget-border)] text-[var(--text-secondary)] text-xs p-3">
                        <p>Qué tan bruscamente cambia el valor de tu portafolio. Un valor alto implica mayor riesgo e incertidumbre diaria.</p>
                    </PopoverContent>
                </Popover>
                <span className="text-2xl font-bold text-white">
                    <PrivacyMask value={`${(portfolio.volatility || 0).toFixed(1)}%`} />
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                    Anualizada <PrivacyMask value={`(S&P 500: ${(benchmark.volatility || 0).toFixed(1)}%)`} />
                </span>
            </div>

            {/* DRAWDOWN */}
            <div className="bg-[var(--widget-bg)] border border-[var(--widget-border)] p-[var(--card-padding)] rounded-xl flex flex-col gap-1 transition-all duration-[var(--transition-base)] hover:border-[var(--widget-border-hover)] hover:shadow-[var(--widget-shadow-hover)] hover:-translate-y-0.5">
                <Popover>
                    <PopoverTrigger asChild>
                        <button type="button" className="text-[var(--text-tertiary)] text-xs font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer hover:text-[var(--text-secondary)] transition-colors duration-[var(--transition-base)] bg-transparent border-none p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 rounded-sm">
                            <AlertTriangle className="w-3 h-3" /> Max. Drawdown <Info className="w-3 h-3 ml-auto opacity-50" />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[200px] bg-[var(--widget-bg-hover)] border-[var(--widget-border)] text-[var(--text-secondary)] text-xs p-3">
                        <p>La caída máxima histórica desde un punto alto. Representa el "peor escenario" de pérdida que hubieras sufrido en el último año.</p>
                    </PopoverContent>
                </Popover>
                <span className="text-2xl font-bold text-red-400">
                    <PrivacyMask value={`-${(portfolio.maxDrawdown || 0).toFixed(1)}%`} />
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                    Peor caída teórica
                </span>
            </div>
        </div>
    )
}
