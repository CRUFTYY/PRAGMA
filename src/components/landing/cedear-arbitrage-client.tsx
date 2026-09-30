'use client'

import { useState, useId } from 'react'
import { AlertCircle, TrendingUp } from 'lucide-react'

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
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <p className="text-xs text-zinc-400">{hint}</p>
        </div>
    )
}

function StatCard({ label, value, color = 'text-white', sub }: { label: string; value: string; color?: string; sub?: string }) {
    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center">
            <p className="text-xs text-zinc-400 uppercase tracking-widest mb-2 font-medium">{label}</p>
            <p className={`text-3xl font-black font-mono ${color}`}>{value}</p>
            {sub && <p className="text-xs text-zinc-400 mt-2">{sub}</p>}
        </div>
    )
}

export function CedearArbitrageClient() {
    const uid = useId()

    const [subyacenteUsd, setSubyacenteUsd] = useState<number | ''>(220) // Precio USD del activo subyacente
    const [ratio, setRatio] = useState<number | ''>(10)                   // Ratio de conversión
    const [precioCedearArs, setPrecioCedearArs] = useState<number | ''>(2500) // Precio ARS del CEDEAR en bolsa
    const [cclRef, setCclRef] = useState<number | ''>(1250)               // CCL de referencia ARS/USD

    const isValid =
        subyacenteUsd !== '' && subyacenteUsd > 0 &&
        ratio !== '' && ratio > 0 &&
        precioCedearArs !== '' && precioCedearArs > 0 &&
        cclRef !== '' && cclRef > 0

    let tcImplicito = '--'
    let precioTeoricoArs = '--'
    let brechaPct = '--'
    let brecha = 0
    let brechaColor = 'text-zinc-400'

    if (isValid) {
        const sub = subyacenteUsd as number
        const r = ratio as number
        const arsPrice = precioCedearArs as number
        const ccl = cclRef as number

        // Precio teórico ARS = (Precio USD subyacente / ratio) × CCL_ref
        const teorico = (sub / r) * ccl
        const tc = arsPrice / (sub / r)
        brecha = ((arsPrice - teorico) / teorico) * 100

        precioTeoricoArs = teorico.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        tcImplicito = tc.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
        brechaPct = `${brecha >= 0 ? '+' : ''}${brecha.toFixed(1)}%`
        brechaColor = brecha > 5 ? 'text-emerald-400' : brecha < -5 ? 'text-red-400' : 'text-yellow-400'
    }

    return (
        <div className="space-y-8 mt-12">
            {/* Inputs */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 md:p-8">
                <h2 className="text-xl font-bold text-white mb-6">Datos del CEDEAR</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <InputField
                        id={`${uid}-subyacente`}
                        label="Precio USD del subyacente"
                        hint='Precio de la acción base en USD (ej. AAPL en NYSE). Consultá en Google o tu broker.'
                        value={subyacenteUsd}
                        min={0.01}
                        step="0.01"
                        onChange={setSubyacenteUsd}
                    />
                    <InputField
                        id={`${uid}-ratio`}
                        label="Ratio de conversión"
                        hint="Cantidad de CEDEARs que equivalen a 1 acción del subyacente. Ejemplo: AAPL ratio = 10."
                        value={ratio}
                        min={0.01}
                        step="0.01"
                        onChange={setRatio}
                    />
                    <InputField
                        id={`${uid}-cedear`}
                        label="Precio ARS del CEDEAR"
                        hint="Precio de cotización actual del CEDEAR en BYMA (en pesos argentinos)."
                        value={precioCedearArs}
                        min={0.01}
                        step="0.01"
                        onChange={setPrecioCedearArs}
                    />
                    <InputField
                        id={`${uid}-ccl`}
                        label="CCL de referencia (ARS/USD)"
                        hint="Tipo de cambio Contado con Liquidación actual. Consultá en Rava o Invertir Online."
                        value={cclRef}
                        min={1}
                        step="1"
                        onChange={setCclRef}
                    />
                </div>
            </div>

            {/* Results */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <StatCard
                    label="Precio ARS Teórico"
                    value={isValid ? `$${precioTeoricoArs}` : '--'}
                    color="text-blue-400"
                    sub="Basado en el CCL de referencia"
                />
                <StatCard
                    label="CCL Implícito del CEDEAR"
                    value={isValid ? `$${tcImplicito}` : '--'}
                    color="text-white"
                    sub="Tipo de cambio que estás pagando"
                />
                <StatCard
                    label="Brecha vs Precio Teórico"
                    value={isValid ? brechaPct : '--'}
                    color={brechaColor}
                    sub={isValid
                        ? brecha > 5 ? 'Prima: el CEDEAR cotiza caro' : brecha < -5 ? 'Descuento: posible oportunidad' : 'Cotización en línea con el CCL'
                        : 'Ingresá todos los valores'
                    }
                />
            </div>

            {/* Interpretation */}
            {isValid && Math.abs(brecha) > 0.5 && (
                <div className={`flex items-start gap-3 rounded-xl p-5 border text-sm ${
                    brecha > 5
                        ? 'bg-yellow-900/20 border-yellow-500/20 text-yellow-200'
                        : brecha < -5
                        ? 'bg-emerald-900/20 border-emerald-500/20 text-emerald-200'
                        : 'bg-zinc-900/50 border-zinc-700 text-zinc-300'
                }`}>
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 opacity-70" />
                    <p>
                        {brecha > 5
                            ? `El CEDEAR cotiza un ${brecha.toFixed(1)}% más caro que su precio teórico. Estás pagando un CCL implícito de $${tcImplicito} cuando el CCL de mercado es $${cclRef}. Considerá esperar o usar otro instrumento para dolarizar.`
                            : brecha < -5
                            ? `El CEDEAR cotiza un ${Math.abs(brecha).toFixed(1)}% más barato que su precio teórico. El CCL implícito es $${tcImplicito} vs CCL de mercado $${cclRef}. Puede ser una oportunidad de entrada o reflejo de menor liquidez.`
                            : `La cotización del CEDEAR está alineada con el CCL de referencia. No hay arbitraje evidente en este momento.`
                        }
                    </p>
                </div>
            )}

            <div className="flex items-start gap-3 bg-zinc-900/40 border border-zinc-800 rounded-xl p-4">
                <TrendingUp className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
                <p className="text-xs text-zinc-400 leading-relaxed">
                    <strong className="text-zinc-400">Nota metodológica:</strong> Esta calculadora usa el precio del subyacente en USD, el ratio de conversión oficial y el CCL de referencia para estimar el precio teórico. Las brechas reales pueden diferir por comisiones, liquidez y el período de parking. No constituye asesoramiento financiero.
                </p>
            </div>
        </div>
    )
}
