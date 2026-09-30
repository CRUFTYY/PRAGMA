'use client'

import { useActionState, useEffect } from 'react'
import { Settings, Save, AlertCircle, Loader2, Percent } from 'lucide-react'
import { savePriceAction } from '../actions'
import { sileo as toast } from 'sileo'

interface PricingFormProps {
    priceMonthly: string
    quarterlyDiscount: string
}

export function PricingForm({ priceMonthly, quarterlyDiscount }: PricingFormProps) {
    const initialState = { success: false, error: null as string | null }
    const [state, formAction, isPending] = useActionState(savePriceAction as any, initialState)

    useEffect(() => {
        if (state?.success) {
            toast.success({ title: 'Precios actualizados y notificaciones enviadas' })
        } else if (state?.error) {
            toast.error({ title: state.error })
        }
    }, [state])

    const monthlyNum = parseFloat(priceMonthly) || 12
    const discountNum = parseFloat(quarterlyDiscount) || 20
    const quarterlyPreview = (monthlyNum * 3 * (1 - discountNum / 100)).toFixed(2)
    const savedPerQuarter = (monthlyNum * 3 - parseFloat(quarterlyPreview)).toFixed(2)

    return (
        <form action={formAction} className="space-y-8">
            {/* Precio mensual */}
            <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">
                    Precio Mensual (USD)
                </label>
                <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-indigo-500/50">$</span>
                    <input
                        name="price"
                        type="number"
                        defaultValue={priceMonthly}
                        step="0.01"
                        min="0.01"
                        required
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-6 pl-12 pr-6 text-3xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-mono"
                    />
                </div>
                <p className="text-[10px] text-zinc-400 ml-1">Cobro recurrente cada mes por Mercado Pago.</p>
            </div>

            {/* Descuento trimestral */}
            <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">
                    Descuento Trimestral (%)
                </label>
                <div className="relative">
                    <Percent className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-indigo-500/50" />
                    <input
                        name="quarterlyDiscount"
                        type="number"
                        defaultValue={quarterlyDiscount}
                        step="1"
                        min="0"
                        max="99"
                        required
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-6 pl-12 pr-6 text-3xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-mono"
                    />
                </div>

                {/* Preview del precio trimestral */}
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-1">
                    <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Preview Trimestral</p>
                    <p className="text-sm text-zinc-300">
                        USD <span className="font-black text-white text-lg">{quarterlyPreview}</span>
                        {' '}cada 3 meses
                        {' '}<span className="text-emerald-400 text-xs">(ahorrás USD {savedPerQuarter} vs mensual)</span>
                    </p>
                    <p className="text-[10px] text-zinc-400">Equivale a USD {(parseFloat(quarterlyPreview) / 3).toFixed(2)}/mes</p>
                </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-4 items-start">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <h4 className="text-xs font-bold text-amber-200">Aviso importante</h4>
                    <p className="text-[10px] text-amber-500/80 leading-relaxed font-medium">
                        Al guardar, se enviará un correo a <strong>todos los suscriptores activos</strong> notificando la actualización.
                        Los cobros futuros en Mercado Pago usarán este precio convertido al dólar cripto del día.
                    </p>
                </div>
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black tracking-[0.2em] uppercase text-xs py-5 rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isPending ? 'Guardando...' : 'Guardar y Notificar Cambios'}
            </button>
        </form>
    )
}
