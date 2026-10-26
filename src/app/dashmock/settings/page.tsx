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
        <div className="mx-auto max-w-3xl space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Configuración de tu cuenta</h1>
                <p className="text-zinc-400">Moneda base, privacidad, alertas y preferencias del dashboard.</p>
            </div>

            <section className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center font-bold">I</div>
                <div className="min-w-0">
                    <p className="text-white font-semibold">investor@pragma.dev</p>
                    <p className="text-sm text-zinc-500">Plan PRO · Portafolio Principal</p>
                </div>
            </section>

            {SECTIONS.map(section => (
                <section key={section.title} className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-white font-semibold">{section.title}</h2>
                        <p className="text-sm text-zinc-500 mt-1">{section.description}</p>
                    </div>
                    <div className="flex gap-1 p-1 rounded-full bg-zinc-950 border border-white/10 w-fit">
                        {section.options.map(option => (
                            <span
                                key={option}
                                className={`px-4 py-1.5 rounded-full text-sm font-semibold ${option === section.active ? 'bg-white text-zinc-950' : 'text-zinc-400'}`}
                            >
                                {option}
                            </span>
                        ))}
                    </div>
                </section>
            ))}

            <section className="rounded-2xl border border-white/10 bg-zinc-900/30 divide-y divide-white/5">
                {NOTIFICATIONS.map(item => (
                    <div key={item.label} className="flex items-center justify-between gap-4 p-5">
                        <span className="text-sm text-zinc-200">{item.label}</span>
                        <span className={`relative inline-flex h-6 w-11 shrink-0 rounded-full ${item.enabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${item.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                        </span>
                    </div>
                ))}
            </section>

            {/* Ajuste del dispositivo, no de la cuenta */}
            <div>
                <EffectsSetting />
            </div>
        </div>
    )
}
