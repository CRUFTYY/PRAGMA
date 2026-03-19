'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toggleTelemetry, deleteAccount, cancelSubscription } from './actions'
import { Shield, Download, Trash2, CheckSquare, Square, CheckCircle2, Sparkles, RefreshCw, XCircle, Activity } from 'lucide-react'
import { sileo as toast } from 'sileo'
import { createClient } from '@/lib/supabase'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettings } from '@/context/price-context'

export function SettingsForm({ initialTelemetry, profile }: { initialTelemetry: boolean, profile: any }) {
    const { refreshInterval, setRefreshInterval } = useSettings()
    const [telemetry, setTelemetry] = useState(initialTelemetry)
    const [loading, setLoading] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [cancelling, setCancelling] = useState(false)
    const [termsAccepted, setTermsAccepted] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    const handleToggleTelemetry = async () => {
        // Optimistic UI: Update state immediately before awaiting the backend
        const nextValue = !telemetry
        setTelemetry(nextValue)
        setLoading(true)
        
        try {
            await toggleTelemetry(nextValue)
            toast.success({ title: nextValue ? 'Telemetría Activada' : 'Telemetría Desactivada' })
        } catch (e: any) {
            // Revert state silently if backend failed
            setTelemetry(!nextValue)
            toast.error({ title: 'Error al actualizar preferencias' })
        } finally {
            setLoading(false)
        }
    }

    const handleCancelSubscription = async () => {
        if (!confirm('¿Estás seguro de que quieres cancelar la renovación automática de PRAGMA.investments PRO? Mantendrás tus beneficios hasta el final del periodo actual.')) return

        setCancelling(true)

        try {
            await toast.promise(cancelSubscription(), {
                loading: { title: 'Cancelando suscripción...' },
                success: { title: 'Suscripción cancelada. No se realizarán más cobros.' },
                error: (e: any) => ({ title: e.message || 'Error al cancelar suscripción' })
            })
            router.refresh()
        } catch (e: any) {
            // Already handled by promise toast
        } finally {
            setCancelling(false)
        }
    }

    const handleExport = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error("No user")

            const exportPromise = (async () => {
                const { data, error } = await supabase.from('transactions').select('*').eq('user_id', user.id)
                if (error) throw error

                // Create a JSON blob and trigger download
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `pragma_export_${new Date().toISOString().split('T')[0]}.json`
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
                URL.revokeObjectURL(url)
                return data
            })()

            await toast.promise(exportPromise, {
                loading: { title: 'Generando exportación...' },
                success: { title: 'Descarga completada' },
                error: { title: 'Error exportando datos' }
            })
        } catch (e) {
            // Error managed by promise toast
        }
    }

    const handleDeleteAccount = async () => {
        if (!termsAccepted) {
            toast.error({ title: 'Debes aceptar los términos de la destrucción de datos antes de proceder.' })
            return
        }

        const confirmStr = prompt('Escribe "ELIMINAR" para confirmar la destrucción total de tu cuenta y base de datos.')
        if (confirmStr !== 'ELIMINAR') return

        setDeleting(true)

        try {
            await toast.promise(deleteAccount(), {
                loading: { title: 'Eliminando todos tus registros permanentemente...' },
                success: { title: 'Tu cuenta ha sido eliminada. Redirigiendo...' },
                error: { title: 'Ocurrió un error. Intenta de nuevo.' }
            })
            window.location.href = '/' // Force fresh load
        } catch (e) {
            // Already handled
            setDeleting(false)
        }
    }

    return (
        <div className="space-y-[var(--space-6)]">

            {/* PRO Subscription Section */}
            {!profile?.is_pro ? (
                <div className="relative group rounded-3xl p-[1px] overflow-hidden bg-gradient-to-br from-blue-500/30 via-transparent to-indigo-500/20 hover:from-blue-500/50 hover:to-indigo-500/40 transition-colors duration-500">
                    <div className="absolute inset-0 bg-blue-500/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

                    <div className="bg-gradient-to-br from-[#0c1020] via-[#05060b] to-[#020205] backdrop-blur-xl rounded-[23px] relative z-10 overflow-hidden shadow-2xl">
                        {/* Glow spots */}
                        <div className="absolute -top-24 -right-12 w-48 h-48 bg-blue-600/20 blur-[60px] rounded-full pointer-events-none" />
                        <div className="absolute -bottom-24 -left-12 w-48 h-48 bg-indigo-600/20 blur-[60px] rounded-full pointer-events-none" />

                        <div className="p-8 md:p-10 relative z-20 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                            <div className="flex-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full text-[10px] font-bold tracking-widest uppercase mb-4">
                                    <Sparkles className="w-3 h-3" /> Exclusivo
                                </span>

                                <h2 className="text-2xl md:text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-cyan-200 to-indigo-300 flex items-center gap-2 drop-shadow-sm tracking-tight">
                                    PRAGMA.investments PRO
                                </h2>

                                <p className="text-sm md:text-base text-blue-100/60 mt-3 max-w-lg leading-relaxed">
                                    Desbloquea alertas y simulaciones ilimitadas, métricas extendidas de Finnhub y telemetría de activos institucionales (CEDEARs).
                                </p>
                            </div>

                            <button
                                onClick={async () => {
                                    if (!(window as any).MercadoPago) {
                                        toast.error({ title: 'MercadoPago no cargó correctamente. Reintenta en unos segundos.' })
                                        return
                                    }

                                    setLoading(true)

                                    try {
                                        const checkoutPromise = (async () => {
                                            const res = await fetch('/api/checkout', {
                                                method: 'POST',
                                                headers: {
                                                    'Content-Type': 'application/json'
                                                },
                                                body: JSON.stringify({ plan: 'monthly' })
                                            })

                                            if (!res.ok) throw new Error('Error en el servidor de checkout')

                                            const { init_point } = await res.json()
                                            if (init_point) {
                                                return init_point
                                            } else {
                                                throw new Error('No se recibió el punto de inicio')
                                            }
                                        })()

                                        const init_point = await toast.promise(checkoutPromise, {
                                            loading: { title: 'Generando link de pago seguro...' },
                                            success: { title: 'Redirigiendo a MercadoPago...' },
                                            error: (e: any) => ({ title: e.message || 'Error conectando a MercadoPago' })
                                        })

                                        if (init_point) {
                                            window.location.href = init_point
                                        }
                                    } catch (e: any) {
                                        console.error('MP Checkout Error:', e)
                                    } finally {
                                        setLoading(false)
                                    }
                                }}
                                disabled={loading}
                                className={`group relative w-full md:w-auto px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-2xl font-bold tracking-widest uppercase text-xs transition-all duration-300 md:hover:scale-105 border border-blue-400/30 overflow-hidden ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <div className="absolute inset-0 block bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[200%] group-hover:animate-[shimmer_1.5s_infinite]" />
                                <span className="relative shadow-sm drop-shadow-md">
                                    {loading ? 'Preparando...' : 'Hacer Upgrade a PRO'}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-emerald-950/10 backdrop-blur-md border border-emerald-900/40 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                        <h2 className="text-lg font-bold text-emerald-300 flex items-center gap-2 mb-1">
                            <CheckCircle2 className="w-5 h-5" />
                            Suscripción Activa: PRAGMA.investments PRO
                        </h2>
                        <div className="flex flex-col gap-1">
                            <p className="text-sm text-emerald-400/60 mt-1">
                                Tu cuenta no tiene limitaciones financieras activas.
                            </p>
                            {profile?.pro_expires_at && (
                                <p className="text-xs text-emerald-500/50">
                                    Vence el: {new Date(profile.pro_expires_at).toLocaleDateString('es-AR')}
                                </p>
                            )}
                        </div>
                    </div>

                    {profile?.mp_subscription_id && (
                        <button
                            onClick={handleCancelSubscription}
                            disabled={loading || cancelling}
                            className="px-6 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl font-bold tracking-widest uppercase text-[10px] hover:bg-red-500/20 hover:text-red-300 transition-all flex items-center gap-2 whitespace-nowrap"
                        >
                            {cancelling ? <RefreshCw className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                            Cancelar Renovación
                        </button>
                    )}
                </div>
            )}

            {/* Preferences Section */}
            <div className="bg-zinc-950/40 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors shadow-2xl">
                <div className="p-5 md:p-7 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                    <Shield className="w-5 h-5 text-zinc-400" />
                    <h2 className="text-lg font-bold text-white tracking-tight">Privacidad y Telemetría</h2>
                </div>
                <div className="p-5 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-200">Compartir Telemetría Anónima</h3>
                        <p className="text-xs text-zinc-500 mt-1.5 max-w-md leading-relaxed">
                            Ayuda a PRAGMA.investments a identificar errores (Sentry) y mejorar métricas de rendimiento (Analytics).
                            Nunca recopilamos importes, transacciones o correos electrónicos para uso comercial.
                        </p>
                    </div>

                    <button
                        onClick={handleToggleTelemetry}
                        disabled={loading}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-[var(--transition-base)] border ${telemetry ? 'bg-[var(--color-trust)] border-[var(--color-trust-border)]' : 'bg-neutral-700 border-[var(--input-border-default)] hover:border-[var(--input-border-hover)]'} focus-visible:outline-none focus-visible:shadow-[var(--input-focus-ring)]`}
                    >
                        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-[var(--transition-base)] ${telemetry ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>

                </div>
            </div>

            {/* Market Data Section */}
            <div className="bg-zinc-950/40 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors shadow-2xl mb-6">
                <div className="p-5 md:p-7 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                    <Activity className="w-5 h-5 text-zinc-400" />
                    <h2 className="text-lg font-bold text-white tracking-tight">Datos de Mercado</h2>
                </div>
                <div className="p-5 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-200">Frecuencia de Actualización</h3>
                        <p className="text-xs text-zinc-500 mt-1.5 max-w-md leading-relaxed">
                            Controla cada cuántos segundos PRAGMA.investments consulta los precios en vivo de tus activos.
                            Una mayor frecuencia consume más recursos pero mantiene tu dashboard sincronizado al segundo.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                        {!profile?.is_pro && (
                            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                                Solo Pro
                            </span>
                        )}
                        <select
                            value={refreshInterval}
                            onChange={(e) => setRefreshInterval(Number(e.target.value))}
                            disabled={!profile?.is_pro}
                            className={`bg-[var(--input-bg-default)] border border-[var(--input-border-default)] text-white text-sm rounded-lg block p-2.5 outline-none transition-all duration-[var(--transition-base)] ${!profile?.is_pro ? 'opacity-50 cursor-not-allowed' : 'hover:border-[var(--input-border-hover)] hover:bg-[var(--input-bg-hover)] focus:border-[var(--input-border-focus)] focus:shadow-[var(--input-focus-ring)]'}`}
                        >
                            <option value="3" className="bg-zinc-900 text-white">3 segundos</option>
                            <option value="5" className="bg-zinc-900 text-white">5 segundos</option>
                            <option value="10" className="bg-zinc-900 text-white">10 segundos</option>
                            <option value="15" className="bg-zinc-900 text-white">15 segundos (Por defecto)</option>
                            <option value="30" className="bg-zinc-900 text-white">30 segundos</option>
                            <option value="60" className="bg-zinc-900 text-white">60 segundos</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Data Portability Section */}
            <div className="bg-zinc-950/40 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-colors shadow-2xl">
                <div className="p-5 md:p-7 border-b border-white/5 bg-white/[0.02] flex items-center gap-3">
                    <Download className="w-5 h-5 text-zinc-400" />
                    <h2 className="text-lg font-bold text-white tracking-tight">Portabilidad de Datos (GDPR)</h2>
                </div>
                <div className="p-5 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-200">Exportar mis Operaciones</h3>
                        <p className="text-xs text-zinc-500 mt-1.5 max-w-md leading-relaxed">
                            Genera un archivo JSON con tu historial de transacciones, depósitos y alertas para respaldos en sistemas de terceros.
                        </p>
                    </div>
                    <button
                        onClick={handleExport}
                        className="px-6 py-2.5 bg-[var(--btn-bg-default)] border border-[var(--btn-border-default)] text-zinc-300 rounded-xl font-bold tracking-widest uppercase text-[10px] hover:bg-[var(--btn-bg-hover)] hover:border-[var(--btn-border-hover)] hover:text-white transition-all duration-[var(--transition-base)] focus-visible:outline-none focus-visible:shadow-[var(--btn-focus-ring)] active:scale-[0.98] w-full md:w-auto"
                    >
                        Exportar JSON
                    </button>
                </div>
            </div>

            {/* Danger Zone */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-950/10 backdrop-blur-md border border-red-900/30 rounded-2xl overflow-hidden shadow-2xl relative"
            >
                <div className="p-5 md:p-7 border-b border-red-900/20 bg-red-950/20 flex items-center gap-3">
                    <motion.div
                        animate={{
                            scale: [1, 1.2, 1],
                            opacity: [0.5, 1, 0.5]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <Trash2 className="w-5 h-5 text-red-500" />
                    </motion.div>
                    <h2 className="text-lg font-bold text-red-400 tracking-tight">Zona de Peligro</h2>
                </div>
                <div className="p-5 md:p-7 flex flex-col md:flex-row justify-between gap-8 md:items-start">
                    <div className="flex-1">
                        <h3 className="text-sm font-semibold text-red-300">Eliminación Permanente</h3>
                        <p className="text-xs text-red-400/70 mt-1.5 max-w-md leading-relaxed">
                            Destruye todos tus datos, perfiles, transacciones y simulacros de forma inmediata y permamente desde la infraestructura. Esta acción <strong className="text-red-200">no es reversible</strong>.
                        </p>

                        <div className="mt-5">
                            <motion.div
                                whileHover={{ x: 5 }}
                                className="group w-fit"
                            >
                                <button
                                    type="button"
                                    className="flex items-start gap-4 cursor-pointer p-2 -m-2 rounded-lg hover:bg-red-500/5 transition-colors select-none text-left"
                                    onClick={() => setTermsAccepted(!termsAccepted)}
                                >
                                    <div
                                        className={`mt-0.5 flex items-center justify-center w-6 h-6 rounded-lg border-2 transition-all duration-300 flex-shrink-0 ${termsAccepted ? 'bg-red-600 border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 'bg-red-950/50 border-red-900 group-hover:border-red-500/50'}`}
                                    >
                                        <AnimatePresence mode="wait">
                                            {termsAccepted && (
                                                <motion.div
                                                    key="checked"
                                                    initial={{ scale: 0, rotate: -45 }}
                                                    animate={{ scale: 1, rotate: 0 }}
                                                    exit={{ scale: 0, rotate: 45 }}
                                                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                                >
                                                    <CheckSquare className="w-4 h-4 text-white" />
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                    <span className="text-sm text-red-400/80 leading-snug max-w-sm group-hover:text-red-300 transition-colors">
                                        Entiendo que perderé irrevocablemente todo mi portafolio, historial y renuncio a cualquier reclamo de recuperación de datos a PRAGMA.investments.
                                    </span>
                                </button>
                            </motion.div>
                        </div>
                    </div>
                    <motion.button
                        whileHover={termsAccepted ? { scale: 1.02 } : {}}
                        whileTap={termsAccepted ? { scale: 0.98 } : {}}
                        onClick={handleDeleteAccount}
                        disabled={deleting || !termsAccepted}
                        className={`w-full md:w-auto px-8 py-4 rounded-xl font-black tracking-widest uppercase text-xs transition-all duration-500 whitespace-nowrap ${termsAccepted
                            ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_30px_rgba(220,38,38,0.4)] border border-red-400/40'
                            : 'bg-red-950/30 text-red-900/50 cursor-not-allowed border border-red-900/20 grayscale'
                            }`}
                    >
                        {deleting ? (
                            <div className="flex items-center gap-2">
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                <span>Destruyendo...</span>
                            </div>
                        ) : (
                            'Eliminar Cuenta'
                        )}
                    </motion.button>
                </div>
            </motion.div>

        </div>
    )
}
