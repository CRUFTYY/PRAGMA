'use client'

import { useState, useId } from 'react'
import { Info } from 'lucide-react'

function InputField({
    id,
    label,
    hint,
    value,
    min,
    step,
    onChange,
}: {
    id: string
    label: string
    hint: string
    value: number | ''
    min: number
    step: string
    onChange: (v: number | '') => void
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-sm font-medium text-zinc-300 block">{label}</label>
            <input
                id={id}
                type="number"
                min={min}
                step={step}
                value={value}
                onChange={(e) => {
                    const raw = e.target.value
                    onChange(raw === '' ? '' : parseFloat(raw))
                }}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <p className="text-xs text-zinc-500">{hint}</p>
        </div>
    )
}

function StatCard({ label, value, color = 'text-white', sub }: { label: string; value: string; color?: string; sub?: string }) {
    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center">
            <p className="text-xs text-zinc-500 uppercase tracking-widest mb-2 font-medium">{label}</p>
            <p className={`text-3xl font-black font-mono ${color}`}>{value}</p>
            {sub && <p className="text-xs text-zinc-500 mt-2 leading-relaxed">{sub}</p>}
        </div>
    )
}

// Rates expressed as decimals per year for pesos buy vs USD equivalent
const currencyOptions = [
    { label: 'USD oficial', value: 'oficial' },
    { label: 'Dólar MEP', value: 'mep' },
    { label: 'Dólar CCL', value: 'ccl' },
    { label: 'Dólar Blue', value: 'blue' },
] as const

type CurrencyKey = (typeof currencyOptions)[number]['value']

export function ImplicitExchangeClient() {
    const uid = useId()

    const [precioArs, setPrecioArs] = useState<number | ''>(300000) // Precio ARS del activo
    const [precioUsd, setPrecioUsd] = useState<number | ''>(220)    // Precio USD internacional del mismo activo
    const [referenceCurrency, setReferenceCurrency] = useState<CurrencyKey>('mep')

    // Reference rates — these are STATIC illustrative values; users must enter real market data
    const [refRates, setRefRates] = useState<Record<CurrencyKey, number | ''>>({
        oficial: 1050,
        mep: 1260,
        ccl: 1285,
        blue: 1300,
    })

    const updateRate = (key: CurrencyKey, v: number | '') => {
        setRefRates(prev => ({ ...prev, [key]: v }))
    }

    const isValid = precioArs !== '' && precioArs > 0 && precioUsd !== '' && precioUsd > 0

    let tcImplicito = '--'
    let gapVsRef = '--'
    let gapPct = 0
    let gapColor = 'text-zinc-400'
    let interpretation = ''

    if (isValid) {
        const arsV = precioArs as number
        const usdV = precioUsd as number
        const tc = arsV / usdV
        tcImplicito = tc.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })

        const ref = refRates[referenceCurrency]
        if (typeof ref === 'number' && ref > 0) {
            gapPct = ((tc - ref) / ref) * 100
            gapVsRef = `${gapPct >= 0 ? '+' : ''}${gapPct.toFixed(1)}%`
            gapColor = Math.abs(gapPct) < 3 ? 'text-emerald-400' : gapPct > 3 ? 'text-red-400' : 'text-yellow-400'
            const currencyLabel = currencyOptions.find(o => o.value === referenceCurrency)?.label ?? referenceCurrency
            if (Math.abs(gapPct) < 3) {
                interpretation = `El tipo de cambio implícito está alineado con el ${currencyLabel}. Sin arbitraje evidente.`
            } else if (gapPct > 0) {
                interpretation = `Estás pagando un CCL implícito ${gapPct.toFixed(1)}% más caro que el ${currencyLabel} de mercado. Revisá si vale la pena operar a esta relación.`
            } else {
                interpretation = `El CCL implícito está ${Math.abs(gapPct).toFixed(1)}% más barato que el ${currencyLabel}. Puede ser una oportunidad o reflejar menor liquidez del activo.`
            }
        }
    }

    return (
        <div className="space-y-8 mt-12">
            {/* Main inputs */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-white mb-2">Datos del Activo</h2>
                <p className="text-zinc-500 text-sm mb-6">Ingresá el precio del mismo activo en pesos y en dólares para calcular el tipo de cambio implícito.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <InputField
                        id={`${uid}-ars`}
                        label="Precio en ARS"
                        hint="Precio de cotización en pesos en el mercado argentino (BYMA)."
                        value={precioArs}
                        min={0.01}
                        step="1"
                        onChange={setPrecioArs}
                    />
                    <InputField
                        id={`${uid}-usd`}
                        label="Precio en USD"
                        hint="Precio del mismo activo en dólares (NYSE, Binance, etc.)."
                        value={precioUsd}
                        min={0.01}
                        step="0.01"
                        onChange={setPrecioUsd}
                    />
                </div>
            </div>

            {/* Reference rates */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-white mb-2">Tipos de Cambio de Referencia</h2>
                <p className="text-zinc-500 text-sm mb-6">Ingresá los tipos de cambio actuales para comparar el implícito contra el mercado. Consultá en Rava, Ámbito o Invertir Online.</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {currencyOptions.map(opt => (
                        <InputField
                            key={opt.value}
                            id={`${uid}-${opt.value}`}
                            label={opt.label}
                            hint=""
                            value={refRates[opt.value]}
                            min={1}
                            step="1"
                            onChange={v => updateRate(opt.value, v)}
                        />
                    ))}
                </div>
                <div className="mt-4">
                    <label className="block text-sm font-medium text-zinc-300 mb-2">Comparar contra:</label>
                    <div className="flex flex-wrap gap-2">
                        {currencyOptions.map(opt => (
                            <button
                                key={opt.value}
                                onClick={() => setReferenceCurrency(opt.value)}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200 ${
                                    referenceCurrency === opt.value
                                        ? 'bg-emerald-500 border-emerald-500 text-black'
                                        : 'bg-transparent border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                    label="Tipo de Cambio Implícito"
                    value={isValid ? `$${tcImplicito}` : '--'}
                    color="text-white"
                    sub="ARS por cada USD del activo"
                />
                <StatCard
                    label={`Brecha vs ${currencyOptions.find(o => o.value === referenceCurrency)?.label ?? ''}`}
                    value={isValid && typeof refRates[referenceCurrency] === 'number' ? gapVsRef : '--'}
                    color={gapColor}
                />
                <StatCard
                    label="Tipo de cambio de referencia"
                    value={typeof refRates[referenceCurrency] === 'number' ? `$${(refRates[referenceCurrency] as number).toLocaleString('es-AR')}` : '--'}
                    color="text-zinc-400"
                    sub={currencyOptions.find(o => o.value === referenceCurrency)?.label}
                />
            </div>

            {interpretation && (
                <div className={`flex items-start gap-3 rounded-xl p-5 border text-sm ${
                    Math.abs(gapPct) < 3
                        ? 'bg-emerald-900/20 border-emerald-500/20 text-emerald-200'
                        : gapPct > 0
                        ? 'bg-red-900/20 border-red-500/20 text-red-200'
                        : 'bg-yellow-900/20 border-yellow-500/20 text-yellow-200'
                }`}>
                    <Info className="w-5 h-5 shrink-0 mt-0.5 opacity-70" />
                    <p>{interpretation}</p>
                </div>
            )}

            <div className="flex items-start gap-3 bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
                <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-500 leading-relaxed">
                    <strong className="text-zinc-400">Casos de uso:</strong> CEDEAR vs acción subyacente en NYSE · Bono en ARS vs tramo USD · Cripto en exchange local vs internacional · Cualquier activo con dual listing. Los tipos de cambio de referencia deben ingresarse manualmente; no se actualizan automáticamente. No constituye asesoramiento financiero.
                </p>
            </div>
        </div>
    )
}
