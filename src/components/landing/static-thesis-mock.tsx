import { StaticWidgetCard } from '@/components/dashboard/widgets/static-widget-card'
import { BadgeCheck, Brain, TrendingUp } from 'lucide-react'

export function StaticThesisMock() {
    return (
        <StaticWidgetCard
            title="Bitácora de Tesis"
            subtitle="Reg. #4092"
            className="h-full min-h-[320px] border-emerald-500/30 bg-[var(--widget-bg)] backdrop-blur-md"
            action={<BadgeCheck className="w-4 h-4 text-emerald-500" />}
        >
            <div className="p-[var(--card-padding-lg)] space-y-[var(--space-6)]">
                {/* Header: The Trade */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-[var(--space-3)]">
                        <div className="bg-orange-500/20 p-[var(--space-2)] rounded-[var(--widget-radius)]">
                            <Brain className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                            <div className="text-lg font-bold text-[var(--text-primary)]">Bitcoin (BTC)</div>
                            <div className="text-xs text-[var(--text-tertiary)] font-mono">COMPRA SPOT · 0.25 BTC</div>
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-emerald-400 font-bold text-lg">+12.5%</div>
                        <div className="text-[10px] text-[var(--text-tertiary)] font-mono">PNL ACTUAL</div>
                    </div>
                </div>

                {/* The Thesis Content */}
                <div className="space-y-[var(--space-2)]">
                    <div className="flex items-center gap-[var(--space-2)] text-xs font-bold text-[var(--text-tertiary)] uppercase tracking-wider">
                        <span>Tesis de Inversión</span>
                        <div className="h-px bg-[var(--widget-border)] flex-1"></div>
                    </div>
                    <div className="bg-[var(--widget-header-bg)] p-[var(--space-4)] rounded-[var(--widget-radius)] border border-[var(--widget-border)] text-sm text-[var(--text-secondary)] italic leading-relaxed font-serif">
                        &quot;La emisión monetaria global se está acelerando nuevamente (QE encubierto). BTC rompió la resistencia de 65k con volumen institucional. Busco exposición asimétrica ante la devaluación del fiat.&quot;
                    </div>
                </div>

                {/* Validation Tags */}
                <div className="flex gap-[var(--space-2)] flex-wrap">
                    <span className="px-[var(--space-2)] py-[var(--space-1)] rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-mono">
                        #MACRO
                    </span>
                    <span className="px-[var(--space-2)] py-[var(--space-1)] rounded bg-blue-500/10 border border-blue-500/20 text-[10px] text-blue-400 font-mono">
                        #LIQUIDITY_CYCLE
                    </span>
                    <span className="px-[var(--space-2)] py-[var(--space-1)] rounded bg-purple-500/10 border border-purple-500/20 text-[10px] text-purple-400 font-mono">
                        #LONG_TERM
                    </span>
                </div>
            </div>
        </StaticWidgetCard>
    )
}
