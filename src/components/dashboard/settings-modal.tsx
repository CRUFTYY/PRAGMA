'use client'

import { useState } from 'react'
import { X, Shield, Activity, Sparkles, CheckCircle2, RefreshCw, XCircle, Trash2, CheckSquare } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toggleTelemetry, deleteAccount, cancelSubscription } from '@/app/actions'
import { sileo as toast } from 'sileo'
import { useSettings } from '@/context/price-context'

interface SettingsModalProps {
    isOpen: boolean
    onClose: () => void
    profile: any
}

type Tab = 'general' | 'subscription' | 'danger'

export function GlobalSettingsModal({ isOpen, onClose, profile }: SettingsModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>('general')
    
    const { refreshInterval, setRefreshInterval } = useSettings()
    const [telemetry, setTelemetry] = useState(profile?.telemetry_enabled ?? true)
    
    // UI states
    const [loading, setLoading] = useState(false)
    const [cancelling, setCancelling] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [termsAccepted, setTermsAccepted] = useState(false)

    if (!isOpen) return null

    const handleToggleTelemetry = async () => {
        const nextValue = !telemetry
        setTelemetry(nextValue)
        setLoading(true)
        try {
            await toggleTelemetry(nextValue)
            toast.success({ title: nextValue ? 'Telemetría Activada' : 'Telemetría Desactivada' })
        } catch (e) {
            setTelemetry(!nextValue)
            toast.error({ title: 'Error al actualizar preferencias' })
        } finally {
            setLoading(false)
        }
    }

    const handleCancelSubscription = async () => {
        if (!confirm('¿Estás seguro de que quieres cancelar la renovación automática?')) return
        setCancelling(true)
        try {
            await toast.promise(cancelSubscription(), {
                loading: { title: 'Cancelando suscripción...' },
                success: { title: 'Suscripción cancelada.' },
                error: (e: any) => ({ title: e.message || 'Error al cancelar' })
            })
            window.location.reload()
        } catch (e) { } finally {
            setCancelling(false)
        }
    }

    const handleUpgradePro = async () => {
        if (!(window as any).MercadoPago) {
            toast.error({ title: 'MercadoPago no cargó correctamente.' })
            return
        }
        setLoading(true)
        try {
            const checkoutPromise = (async () => {
                const res = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ plan: 'monthly' })
                })
                if (!res.ok) throw new Error('Error en el servidor de checkout')
                const { init_point } = await res.json()
                if (init_point) return init_point
                throw new Error('No se recibió el punto de inicio')
            })()

            const init_point = await toast.promise(checkoutPromise, {
                loading: { title: 'Generando link seguro...' },
                success: { title: 'Redirigiendo a MercadoPago...' },
                error: (e: any) => ({ title: e.message || 'Error conectando' })
            })
            if (init_point) window.location.href = init_point
        } catch (e) { } finally {
            setLoading(false)
        }
    }

    const handleDeleteAccount = async () => {
        if (!termsAccepted) return
        const confirmStr = prompt('Escribe "ELIMINAR" para confirmar la destrucción de tu cuenta.')
        if (confirmStr !== 'ELIMINAR') return
        setDeleting(true)
        try {
            await toast.promise(deleteAccount(), {
                loading: { title: 'Eliminando registros...' },
                success: { title: 'Cuenta eliminada. Redirigiendo...' },
                error: { title: 'Ocurrió un error. Intenta de nuevo.' }
            })
            window.location.href = '/'
        } catch (e) { setDeleting(false) }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />
            
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-4xl bg-[#0A0A0B] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]"
            >
                {/* Right Side Header Close Button (Mobile Absolute) */}
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors z-50 md:hidden">
                    <X className="w-5 h-5" />
                </button>

                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 bg-zinc-900/50 border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col gap-2 relative">
                    <h2 className="text-xl font-black text-white mb-6 uppercase tracking-widest hidden md:block">Configuración</h2>
                    
                    <button 
                        onClick={() => setActiveTab('general')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'general' ? 'bg-zinc-800 text-white shadow-sm border-white/5' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Shield className="w-4 h-4" />
                        Ajustes Generales
                    </button>

                    <button 
                        onClick={() => setActiveTab('subscription')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'subscription' ? 'bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)] border-blue-500/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Suscripción PRO
                    </button>

                    <div className="md:mt-auto pt-4 md:border-none border-t border-white/5 hidden md:block" />

                    <button 
                        onClick={() => setActiveTab('danger')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'danger' ? 'bg-red-500/10 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.1)] border-red-500/20' : 'text-zinc-500 hover:text-red-400 hover:bg-red-500/5'}`}
                    >
                        <Trash2 className="w-4 h-4" />
                        Zona de Peligro
                    </button>
                </div>

                {/* Main Content Pane */}
                <div className="flex-1 p-6 md:p-10 bg-gradient-to-br from-zinc-950 to-[#0A0A0B] overflow-y-auto relative">
                    <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors hidden md:block z-50">
                        <X className="w-5 h-5" />
                    </button>

                    <AnimatePresence mode="wait">
                        {activeTab === 'general' && (
                            <motion.div key="general" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl">
                                <div>
                                    <h3 className="text-2xl font-black text-white mb-2">Ajustes Generales</h3>
                                    <p className="text-sm text-zinc-400">Personaliza la experiencia y privacidad de PRAGMA.</p>
                                </div>
                                
                                <div className="space-y-6">
                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300">
                                                <Shield className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white">Privacidad y Telemetría</h4>
                                                <p className="text-xs text-zinc-400">Ayúdanos a identificar errores anónimamente.</p>
                                            </div>
                                            <div className="ml-auto">
                                                <button onClick={handleToggleTelemetry} disabled={loading} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${telemetry ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${telemetry ? 'translate-x-6' : 'translate-x-1'}`} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300">
                                                <Activity className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white">Frecuencia de Actualización</h4>
                                                <p className="text-xs text-zinc-400">Velocidad del motor en vivo.</p>
                                            </div>
                                            <div className="ml-auto">
                                                <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} disabled={!profile?.is_pro} className={`bg-zinc-900 border border-white/10 text-white text-sm rounded-lg block p-2 outline-none ${!profile?.is_pro ? 'opacity-50' : 'hover:border-white/20'}`}>
                                                    <option value="3">3 seg</option>
                                                    <option value="5">5 seg</option>
                                                    <option value="15">15 seg</option>
                                                    <option value="60">60 seg</option>
                                                </select>
                                                {!profile?.is_pro && <span className="block text-[9px] text-blue-400 text-right mt-1 font-bold">SOLO PRO</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'subscription' && (
                            <motion.div key="subscription" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl h-full">
                                <div>
                                    <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">Suscripción PRO</h3>
                                    <p className="text-sm text-blue-200/60">Eleva tus inversiones al nivel institucional.</p>
                                </div>
                                
                                {!profile?.is_pro ? (
                                    <div className="bg-gradient-to-br from-[#0c1020] to-[#05060b] border border-blue-500/20 rounded-3xl p-8 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-[50px] pointer-events-none" />
                                        <Sparkles className="w-8 h-8 text-blue-400 mb-6" />
                                        <h4 className="text-xl font-bold text-white mb-2">Pásate a PRAGMA.investments PRO</h4>
                                        <ul className="space-y-3 text-sm text-blue-100/70 mb-8 list-none">
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Alertas en tiempo real</li>
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Cotizaciones directas sin lag</li>
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Simulaciones ilimitadas</li>
                                        </ul>
                                        <button onClick={handleUpgradePro} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-[0_0_20px_rgba(37,99,235,0.3)] text-sm tracking-widest uppercase">
                                            {loading ? 'Preparando...' : 'Hacer Upgrade'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-3xl p-8">
                                        <div className="flex items-center gap-3 mb-4">
                                            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                                            <h4 className="text-lg font-bold text-emerald-300">Suscripción Activa</h4>
                                        </div>
                                        <p className="text-sm text-emerald-400/60 mb-6">Disfrutando de los beneficios Institucionales.</p>
                                        {profile?.mp_subscription_id && (
                                            <button onClick={handleCancelSubscription} disabled={cancelling} className="text-xs bg-red-500/10 text-red-500 hover:bg-red-500/20 font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                                                {cancelling ? <RefreshCw className="w-3 h-3 animate-spin"/> : <XCircle className="w-3 h-3" />}
                                                Cancelar Renovación
                                            </button>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'danger' && (
                            <motion.div key="danger" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl">
                                <div>
                                    <h3 className="text-2xl font-black text-red-500 mb-2">Zona de Peligro</h3>
                                    <p className="text-sm text-red-400/70">Desmantelamiento total y permanente de la cuenta.</p>
                                </div>
                                <div className="bg-red-950/20 border border-red-900/40 rounded-3xl p-8">
                                    <Trash2 className="w-8 h-8 text-red-500 mb-6" />
                                    <h4 className="text-lg font-bold text-white mb-2">Eliminar Definitivamente</h4>
                                    <p className="text-sm text-red-200/60 mb-8 leading-relaxed">
                                        Perderás todos los portafolios, historial de transacciones y estados calculados. Esta acción borra drásticamente la base de datos para tu UUID y es absolutamente irreversible.
                                    </p>
                                    
                                    <button onClick={() => setTermsAccepted(!termsAccepted)} className="flex items-start gap-4 p-2 -mx-2 mb-6 rounded-lg hover:bg-red-500/5 transition-colors text-left w-full group">
                                        <div className={`mt-0.5 w-6 h-6 flex-shrink-0 rounded-lg flex items-center justify-center border-2 transition-colors ${termsAccepted ? 'bg-red-600 border-red-600' : 'border-red-900/50 group-hover:border-red-500/50'}`}>
                                            {termsAccepted && <CheckSquare className="w-4 h-4 text-white" />}
                                        </div>
                                        <span className="text-xs text-red-400/80 group-hover:text-red-300 transition-colors">Entiendo que no puedo revertir mi historial.</span>
                                    </button>

                                    <button onClick={handleDeleteAccount} disabled={!termsAccepted || deleting} className={`w-full font-black text-xs uppercase tracking-widest py-4 rounded-xl transition-all ${termsAccepted ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'bg-red-900/20 text-red-900/50 cursor-not-allowed'}`}>
                                        Eliminar Cuenta
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    )
}
