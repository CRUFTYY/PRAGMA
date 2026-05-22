'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Check, Sparkles, Zap, Shield, HelpCircle, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface UpgradeModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
}

const PRO_BENEFITS = [
    {
        title: 'Live P&L en Tiempo Real',
        desc: 'Actualizaciones de pérdidas y ganancias al segundo en sintonía con las cotizaciones en vivo.',
    },
    {
        title: 'Historial Fiscal para Contadores',
        desc: 'Exportación consolidada de operaciones convertida al oficial del Banco Nación vendedor del día de liquidación.',
    },
    {
        title: 'Seguimiento de Objetivos (Goals)',
        desc: 'Planificador interactivo con proyección de tasas requeridas y alertas de desvío.',
    },
    {
        title: 'Calculadora What-If Integrada',
        desc: 'Simula escenarios de precios con conversión instantánea ARS/USD a tasas Blue/MEP/Cripto.',
    },
    {
        title: 'Calendario Determinista de Eventos',
        desc: 'Cronograma automático de cobros futuros de dividendos y cupones de bonos y ONs argentinas.',
    },
    {
        title: 'Alertas de Portafolio Avanzadas',
        desc: 'Notificaciones vía email, push o in-app de concentración de riesgo o drawdowns críticos.',
    },
    {
        title: 'AI Auditor e Tesis Ilimitadas',
        desc: 'Bitácora y análisis de tesis de inversión sin límites ni restricciones.',
    }
]

export function UpgradeModal({ open, onOpenChange }: UpgradeModalProps) {
    const router = useRouter()
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly'>('quarterly')
    const [loading, setLoading] = useState(false)

    const handleSubscribe = async () => {
        setLoading(true)
        try {
            // Redirigir a la página de pricing/checkout de la app
            toast.loading('Preparando pasarela de pago segura...')
            router.push('/pricing')
            onOpenChange(false)
        } catch (error) {
            console.error('Checkout error:', error)
            toast.error('Ocurrió un error al procesar la suscripción')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-zinc-950/95 backdrop-blur-2xl border border-zinc-800/80 text-white shadow-[0_0_50px_-12px_rgba(99,102,241,0.25)] rounded-2xl overflow-hidden p-0 sm:max-w-2xl">
                
                {/* Glowing Aura Effect */}
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/10 via-transparent to-transparent z-0" />

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-5 h-full">
                    
                    {/* Left: Benefits breakdown */}
                    <div className="md:col-span-3 p-6 border-b md:border-b-0 md:border-r border-zinc-800/60 flex flex-col justify-between">
                        <div>
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 text-[10px] font-bold uppercase tracking-wider mb-4 animate-pulse">
                                <Sparkles className="w-3.5 h-3.5" />
                                Desbloquea PRAGMA PRO
                            </div>
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-black tracking-tight text-white leading-none">
                                    Lleva tu Patrimonio al Siguiente Nivel
                                </DialogTitle>
                                <DialogDescription className="text-xs text-zinc-400 mt-2">
                                    Herramientas cuantitativas diseñadas para actuar, optimizar y planificar con precisión profesional.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="mt-6 space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
                                {PRO_BENEFITS.map((benefit, index) => (
                                    <div key={index} className="flex gap-3 items-start">
                                        <div className="p-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mt-0.5">
                                            <Check className="w-3.5 h-3.5" />
                                        </div>
                                        <div>
                                            <h4 className="text-xs font-black text-zinc-100">{benefit.title}</h4>
                                            <p className="text-[11px] text-zinc-400 leading-normal mt-0.5">{benefit.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-zinc-800/40 flex items-center justify-between text-[10px] text-zinc-500">
                            <span className="flex items-center gap-1">
                                <Shield className="w-3 h-3 text-indigo-400" /> Transacción Segura
                            </span>
                            <span className="flex items-center gap-1 cursor-pointer hover:text-zinc-300">
                                <HelpCircle className="w-3 h-3" /> Soporte Preferencial
                            </span>
                        </div>
                    </div>

                    {/* Right: Price & CTA Card */}
                    <div className="md:col-span-2 p-6 bg-zinc-900/30 flex flex-col justify-between">
                        <div className="space-y-6">
                            <div className="flex rounded-xl p-1 bg-zinc-900 border border-zinc-800/80">
                                <button
                                    type="button"
                                    onClick={() => setBillingCycle('monthly')}
                                    className={cn(
                                        "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all",
                                        billingCycle === 'monthly'
                                            ? 'bg-zinc-800 text-white shadow-sm'
                                            : 'text-zinc-500 hover:text-zinc-300'
                                    )}
                                >
                                    Mensual
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBillingCycle('quarterly')}
                                    className={cn(
                                        "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all relative",
                                        billingCycle === 'quarterly'
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-zinc-500 hover:text-zinc-300'
                                    )}
                                >
                                    Trimestral
                                    <span className="absolute -top-2.5 -right-1.5 bg-amber-500 text-[8px] font-black text-zinc-950 px-1 py-0.5 rounded-full uppercase tracking-wider animate-bounce">
                                        -20%
                                    </span>
                                </button>
                            </div>

                            <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest leading-none">PRAGMA PRO</span>
                                
                                <div className="mt-4 flex items-baseline justify-center font-mono">
                                    <span className="text-3xl font-black text-white">$</span>
                                    <span className="text-5xl font-black tracking-tight text-white tabular-nums">
                                        {billingCycle === 'monthly' ? '28' : '24'}
                                    </span>
                                    <span className="text-xs text-zinc-500 ml-1">/mes</span>
                                </div>

                                <p className="text-[10px] text-zinc-500 mt-2 font-medium">
                                    {billingCycle === 'monthly' 
                                        ? 'Cobrado mensualmente. Cancela cuando quieras.' 
                                        : 'Facturado trimestralmente ($72). Ahorra $12 anuales.'}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4 mt-6 md:mt-0">
                            <button
                                type="button"
                                onClick={handleSubscribe}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl text-sm transition-all shadow-[0_4px_20px_-4px_rgba(99,102,241,0.5)] active:scale-[0.98]"
                            >
                                Suscribirme Ahora
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <p className="text-[9px] text-zinc-500 text-center leading-normal">
                                Al suscribirte aceptas nuestros Términos de Servicio. No hay contratos forzosos. Cancela online en 1 clic.
                            </p>
                        </div>
                    </div>

                </div>

            </DialogContent>
        </Dialog>
    )
}
