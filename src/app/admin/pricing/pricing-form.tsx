'use client'

import { useState } from 'react'
import { Settings, Save, AlertCircle, Loader2 } from 'lucide-react'
import { savePriceAction } from '../actions'
import { toast } from 'sonner'

export function PricingForm({ currentPrice }: { currentPrice: string }) {
    const [loading, setLoading] = useState(false)

    async function handleSubmit(formData: FormData) {
        setLoading(true)
        try {
            const result = await savePriceAction(formData)
            if (result?.success) {
                toast.success('Precio actualizado y notificaciones enviadas')
            } else {
                toast.error(result?.error || 'Error al actualizar el precio')
            }
        } catch (error) {
            toast.error('Ocurrió un error inesperado')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form action={handleSubmit} className="space-y-8">
            <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Precio en Dólares (USD)</label>
                <div className="relative">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-indigo-500/50">$</span>
                    <input
                        name="price"
                        type="number"
                        defaultValue={currentPrice}
                        step="0.01"
                        required
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-6 pl-12 pr-6 text-3xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40 transition-all font-mono"
                    />
                </div>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/10 flex gap-4 items-start">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                    <h4 className="text-xs font-bold text-amber-200">Aviso importante</h4>
                    <p className="text-[10px] text-amber-500/80 leading-relaxed font-medium">
                        Al guardar, se enviará automáticamente un correo electrónico a <strong>todos los suscriptores activos</strong> notificando la actualización del precio y su próxima fecha de cobro.
                    </p>
                </div>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black tracking-[0.2em] uppercase text-xs py-5 rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {loading ? 'Guardando...' : 'Guardar y Notificar Cambios'}
            </button>
        </form>
    )
}
 toxicology shadow - indigo - 500 / 20
