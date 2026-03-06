import prisma from '@/lib/prisma'
import { updateSystemSetting } from '../actions'
import { Card } from '@/components/ui/card'
import { Settings, Globe, Mail, Save, AlertCircle, Info } from 'lucide-react'
import { TemplateEditor } from './template-editor'

export default async function AdminPricingPage() {
    let currentPrice = '10'
    const DEFAULT_TEMPLATE = `
<div style="font-family: sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f;">
    <h1 style="color: #6366f1;">Hola {{name}}!</h1>
    <p>Te informamos que el precio de la suscripción de PRAGMA se ha actualizado.</p>
    <p style="font-size: 24px; font-weight: bold; margin: 20px 0; color: #fff;">Nuevo Precio: \${{price}} USD</p>
    <p>Tu próxima fecha de débito será el <strong>{{date}}</strong>.</p>
    <p>Gracias por seguir confiando en nuestra tecnología.</p>
    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #666;">Equipo de PRAGMA</p>
</div>
`

    let emailTemplate = DEFAULT_TEMPLATE
    try {
        const [priceSetting, templateSetting] = await Promise.all([
            prisma.system_settings.findUnique({
                where: { key: 'SUBSCRIPTION_PRICE_USD' }
            }),
            prisma.system_settings.findUnique({
                where: { key: 'EMAIL_TEMPLATE_PRICE_UPDATE' }
            })
        ])
        currentPrice = priceSetting?.value || '10'
        emailTemplate = templateSetting?.value || DEFAULT_TEMPLATE
    } catch (error) {
        console.error("Error fetching settings:", error)
    }

    return (
        <div className="space-y-10 max-w-4xl">
            <div>
                <h1 className="text-3xl font-black text-white tracking-tight mb-2">Configuración de Suscripción</h1>
                <p className="text-zinc-500 text-sm">Administra el modelo de negocio y comunica cambios de precio.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-6">
                    <div className="p-8 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-md">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 rounded-2xl bg-indigo-500/10">
                                <Settings className="w-6 h-6 text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-white leading-tight">Monto Base de Suscripción</h2>
                                <p className="text-xs text-zinc-500 mt-1">Este valor se convierte dinámicamente a pesos (ARS) usando el Dólar Cripto.</p>
                            </div>
                        </div>

                        <form action={async (formData) => {
                            'use server'
                            const newPrice = formData.get('price') as string
                            await updateSystemSetting('SUBSCRIPTION_PRICE_USD', newPrice)
                        }} className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Precio en Dólares (USD)</label>
                                <div className="relative">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-indigo-500/50">$</span>
                                    <input
                                        name="price"
                                        type="number"
                                        defaultValue={currentPrice}
                                        step="0.01"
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
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black tracking-[0.2em] uppercase text-xs py-5 rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                            >
                                <Save className="w-4 h-4" />
                                Guardar y Notificar Cambios
                            </button>
                        </form>
                    </div>

                    <div className="p-8 rounded-3xl bg-zinc-900/10 border border-dashed border-white/10">
                        <div className="flex gap-4 items-start">
                            <Info className="w-5 h-5 text-zinc-500 flex-shrink-0 mt-0.5" />
                            <div className="space-y-3">
                                <h4 className="text-sm font-bold text-zinc-300">¿Cómo funciona la conversión?</h4>
                                <p className="text-xs text-zinc-500 leading-relaxed">
                                    PRAGMA utiliza una lógica de 2 capas:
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
                        <p className="text-[10px] text-zinc-500 leading-relaxed mb-4 italic">
                            "Hola! Te escribimos para contarte que hemos actualizado el precio de PRAGMA PRO a ${currentPrice} USD..."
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
                                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">Servidor</span>
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Operativo</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">Mail Node</span>
                                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Activo</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
