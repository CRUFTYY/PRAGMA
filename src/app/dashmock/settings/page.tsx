import Link from 'next/link'
import { EffectsSetting } from '@/components/dashboard/effects-setting'

const SECTIONS = [
    {
        title: 'Moneda base',
        description: 'Moneda en la que se expresan el patrimonio y los resultados.',
        options: ['USD', 'ARS'],
        active: 'USD',
    },
    {
        title: 'Privacidad de valores',
        description: 'Oculta montos al abrir el panel, útil si compartís la pantalla.',
        options: ['Desactivada', 'Activada'],
        active: 'Desactivada',
    },
]

const NOTIFICATIONS = [
    { label: 'Alertas de precio por email', enabled: true },
    { label: 'Resumen semanal de coherencia', enabled: true },
    { label: 'Vencimiento de cupones y dividendos', enabled: false },
]

export default function MockSettingsPage() {
    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] px-4 sm:px-8 py-10">
            <div className="mx-auto max-w-3xl space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="pv2-editorial text-3xl text-[var(--pv2-ink-strong)] mb-2">
                            Configuración de tu cuenta
                        </h1>
                        <p className="text-sm text-[var(--pv2-muted)]">
                            Moneda base, privacidad, alertas y preferencias del dashboard.
                        </p>
                    </div>
                    <Link
                        href="/dashmock"
                        className="pv2-btn-secondary text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center"
                    >
                        Volver a la demo
                    </Link>
                </div>

                <section className="pv2-dash-panel p-6 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/[0.08] border border-white/[0.14] text-[var(--pv2-ink-strong)] flex items-center justify-center font-semibold">
                        I
                    </div>
                    <div className="min-w-0">
                        <p className="text-[var(--pv2-ink-strong)] font-semibold">usuario@ejemplo.com</p>
                        <p className="text-sm text-[var(--pv2-muted)]">Plan PRO · Portafolio Principal</p>
                    </div>
                </section>

                {SECTIONS.map((section) => (
                    <section
                        key={section.title}
                        className="pv2-dash-panel p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                        <div>
                            <h2 className="text-[var(--pv2-ink-strong)] font-semibold mb-1">{section.title}</h2>
                            <p className="text-sm text-[var(--pv2-muted)]">{section.description}</p>
                        </div>
                        <div className="flex gap-1 p-1 rounded-full bg-[#090b0a] border border-[var(--pv2-line)] w-fit">
                            {section.options.map((option) => (
                                <span
                                    key={option}
                                    className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                                        option === section.active
                                            ? 'bg-[#f8faf8] text-[#080a09]'
                                            : 'text-[var(--pv2-muted)]'
                                    }`}
                                >
                                    {option}
                                </span>
                            ))}
                        </div>
                    </section>
                ))}

                <section className="pv2-dash-panel divide-y divide-[var(--pv2-line)]">
                    {NOTIFICATIONS.map((item) => (
                        <div key={item.label} className="flex items-center justify-between gap-4 p-5">
                            <span className="text-sm text-[var(--pv2-ink)]">{item.label}</span>
                            <span
                                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full ${
                                    item.enabled ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                }`}
                            >
                                <span
                                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                                        item.enabled ? 'translate-x-5' : 'translate-x-0.5'
                                    }`}
                                />
                            </span>
                        </div>
                    ))}
                </section>

                {/* Ajuste del dispositivo, no de la cuenta */}
                <div>
                    <EffectsSetting />
                </div>
            </div>
        </div>
    )
}
