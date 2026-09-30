import { PricingForm } from './pricing-form'
import { Card } from '@/components/ui/card'
import { Globe, Mail, Info } from 'lucide-react'
import { TemplateEditor } from './template-editor'
import { getPricingSettings } from '../queries'

export const dynamic = 'force-dynamic'

export default async function AdminPricingPage() {
    const { priceMonthly, quarterlyDiscount, emailTemplate } = await getPricingSettings();

    return (
        <div className="space-y-10 max-w-4xl">
            <div>
                <h1 className="text-3xl font-black text-white tracking-tight mb-2">Configuración de Suscripción</h1>
                <p className="text-zinc-400 text-sm">Administra el modelo de negocio y comunica cambios de precio.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="p-8 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-md">
                        <PricingForm priceMonthly={priceMonthly} quarterlyDiscount={quarterlyDiscount} />
                    </div>

                    <div className="p-8 rounded-3xl bg-zinc-900/10 border border-dashed border-white/10">
                        <div className="flex gap-4 items-start">
                            <Info className="w-5 h-5 text-zinc-400 flex-shrink-0 mt-0.5" />
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-zinc-300">¿Cómo funciona la conversión?</h4>
                                <p className="text-xs text-zinc-400 leading-relaxed">
                                    PRAGMA.investments utiliza una lógica de 2 capas:
                                </p>
                                <ul className="space-y-2">
                                    <li className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
                                        <div className="w-1 h-1 rounded-full bg-indigo-500" />
                                        Se multiplica el <strong>Precio USD</strong> definido arriba.
                                    </li>
                                    <li className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
                                        <div className="w-1 h-1 rounded-full bg-indigo-500" />
                                        Se usa la cotización del <strong>Dólar Cripto</strong> del momento.
                                    </li>
                                    <li className="flex items-center gap-2 text-[10px] text-zinc-400 font-medium">
                                        <div className="w-1 h-1 rounded-full bg-indigo-500" />
                                        El monto final en ARS se envía a Mercado Pago.
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 rounded-3xl bg-indigo-600/10 border border-indigo-500/20">
                        <div className="p-2 rounded-xl bg-indigo-500/20 w-fit mb-4">
                            <Mail className="w-5 h-5 text-indigo-400" />
                        </div>
                        <h3 className="text-sm font-bold text-white mb-2">Previsualización de Email</h3>
                        <p className="text-[10px] text-zinc-400 leading-relaxed mb-4 italic">
                            "Hola! Te escribimos para contarte que hemos actualizado el precio de PRAGMA.investments PRO a ${priceMonthly} USD/mes..."
                        </p>
                        <TemplateEditor initialTemplate={emailTemplate} />
                    </div>

                    <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5">
                        <div className="p-2 rounded-xl bg-zinc-800 w-fit mb-4">
                            <Globe className="w-5 h-5 text-zinc-400" />
                        </div>
                        <h3 className="text-sm font-bold text-white mb-2">Estado de Nodo</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">Servidor</span>
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Operativo</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-widest">Mail Node</span>
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Activo</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
