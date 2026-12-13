'use client'

import { SlidersHorizontal } from 'lucide-react'
import { setPerfPreference, usePerfLite, usePerfPreference, type PerfPreference } from '@/hooks/use-perf-lite'

const OPTIONS: { value: PerfPreference; label: string }[] = [
    { value: 'auto', label: 'Automático' },
    { value: 'full', label: 'Completos' },
    { value: 'lite', label: 'Reducidos' },
]

/**
 * Configuración → Efectos. "Automático" usa la detección de app/layout.tsx
 * (sin aceleración por hardware, ahorro de datos, equipo lento → reducidos).
 * El cambio se aplica al instante y queda guardado en este navegador.
 */
export function EffectsSetting() {
    const pref = usePerfPreference()
    const lite = usePerfLite()

    return (
        <div className="pv2-dash-well p-4 sm:p-5 space-y-4">
            <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-black/45 border border-[var(--pv2-line)] flex items-center justify-center text-[var(--pv2-ink-strong)] shrink-0">
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                    <h4 id="effects-setting-label" className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                        Efectos visuales
                    </h4>
                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5 leading-relaxed">
                        Los reducidos quitan desenfoques, sombras grandes y animaciones de desplazamiento para que todo vaya fluido en equipos sin aceleración gráfica.
                        {pref === 'auto' && <> Ahora: <span className="text-[var(--pv2-ink-strong)] font-medium">{lite ? 'reducidos' : 'completos'}</span>.</>}
                    </p>
                </div>
            </div>
            <div role="radiogroup" aria-labelledby="effects-setting-label" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/45 border border-[var(--pv2-line)]">
                {OPTIONS.map((o) => {
                    const active = pref === o.value
                    return (
                        <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPerfPreference(o.value)}
                            className={`min-h-10 rounded-lg text-xs transition-colors duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pv2-accent)] ${
                                active
                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                    : 'text-[var(--pv2-muted)] font-medium hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                            }`}
                        >
                            {o.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
