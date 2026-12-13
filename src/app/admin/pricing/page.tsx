import { PricingForm } from './pricing-form'
import { Globe, Info, Mail } from 'lucide-react'
import { TemplateEditor } from './template-editor'
import { getPricingSettings } from '../queries'

export const dynamic = 'force-dynamic'

export default async function AdminPricingPage() {
    const { priceMonthly, quarterlyDiscount, emailTemplate } = await getPricingSettings()

    return (
        <div className="space-y-7 max-w-5xl">
            <div>
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
                    Configuración de Suscripción
                </h1>
                <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
                    Administrá tarifas PRO, descuentos trimestrales y avisos automáticos por correo.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-5">
                    <div className="pv2-dash-panel p-6">
                        <PricingForm priceMonthly={priceMonthly} quarterlyDiscount={quarterlyDiscount} />
                    </div>

                    <div className="pv2-dash-well p-5 flex gap-3.5 items-start">
                        <Info className="w-4 h-4 text-[var(--pv2-accent)] shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="space-y-2">
                            <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                Conversión dinámica USD → ARS
                            </h2>
                            <ul className="space-y-1.5 text-xs text-[var(--pv2-muted)]">
                                <li>• Se toma el precio base mensual en <strong className="text-[var(--pv2-ink-strong)]">USD</strong> definido arriba.</li>
                                <li>• Se aplica el <strong className="text-[var(--pv2-ink-strong)]">Dólar Cripto</strong> vigente en servidor para evitar desfasajes.</li>
                                <li>• El monto liquidado en pesos se envía directo al checkout de Mercado Pago.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                    <div className="pv2-dash-panel p-6 space-y-4">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-[var(--pv2-accent-soft)] border border-[var(--pv2-accent-border)] text-[var(--pv2-accent)]">
                                <Mail className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                Plantilla de Email
                            </h2>
                        </div>
                        <p className="text-xs text-[var(--pv2-muted)] leading-relaxed italic">
                            &ldquo;Hola! Actualizamos el plan PRAGMA PRO a ${priceMonthly} USD/mes…&rdquo;
                        </p>
                        <TemplateEditor initialTemplate={emailTemplate} />
                    </div>

                    <div className="pv2-dash-panel p-6 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-white/[0.04] border border-[var(--pv2-line)] text-[var(--pv2-muted)]">
                                <Globe className="w-4 h-4" aria-hidden="true" />
                            </div>
                            <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                Estado de Facturación
                            </h2>
                        </div>
                        <div className="space-y-2 pt-1 text-xs">
                            <div className="flex justify-between">
                                <span className="text-[var(--pv2-muted)]">Tarifa mensual activa</span>
                                <span className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">US$ {priceMonthly}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[var(--pv2-muted)]">Descuento trimestral</span>
                                <span className="pv2-mono font-semibold text-[var(--pv2-positive)]">{quarterlyDiscount}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
