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
        <div className="bg-white/[0.02] border border-[var(--pv2-line)] rounded-2xl p-5">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-[var(--pv2-line)] flex items-center justify-center text-[var(--pv2-ink)] flex-shrink-0">
                    <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                    <h4 id="effects-setting-label" className="font-bold text-white">Efectos visuales</h4>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Los reducidos quitan desenfoques, sombras grandes y animaciones de desplazamiento para que todo vaya fluido en equipos sin aceleración gráfica.
                        {pref === 'auto' && <> Ahora: <span className="text-zinc-200">{lite ? 'reducidos' : 'completos'}</span>.</>}
                    </p>
                </div>
            </div>
            <div role="radiogroup" aria-labelledby="effects-setting-label" className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-black/30 border border-white/5">
                {OPTIONS.map((o) => {
                    const active = pref === o.value
                    return (
                        <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setPerfPreference(o.value)}
                            className={`min-h-10 rounded-lg text-xs font-bold transition-colors duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 ${active ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]'}`}
                        >
                            {o.label}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
