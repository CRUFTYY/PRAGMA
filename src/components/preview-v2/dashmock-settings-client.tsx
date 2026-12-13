'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
    Activity,
    CheckCircle2,
    Clock,
    CreditCard,
    Crown,
    Download,
    Eye,
    EyeOff,
    FileSpreadsheet,
    FileText,
    Scale,
    Shield,
    SlidersHorizontal,
    TrendingUp,
    XCircle,
} from 'lucide-react'
import { EffectsSetting } from '@/components/dashboard/effects-setting'

type DemoSection = 'general' | 'billing' | 'data' | 'activity' | 'account'

const DEMO_SECTIONS: Array<{ id: DemoSection; label: string; desc: string; icon: React.ElementType }> = [
    { id: 'general', label: 'General y Preferencias', desc: 'Identidad, moneda y visualización', icon: SlidersHorizontal },
    { id: 'billing', label: 'Suscripción y Pagos', desc: 'Plan, renovación y comprobantes', icon: CreditCard },
    { id: 'data', label: 'Exportar e Importar', desc: 'CSV, JSON y backup mensual', icon: Download },
    { id: 'activity', label: 'Registro de Actividad', desc: 'Bitácora de operaciones y eventos', icon: Activity },
    { id: 'account', label: 'Seguridad y Cuenta', desc: 'Sesión y eliminación', icon: Shield },
]

export function DashMockSettingsClient() {
    const [activeSection, setActiveSection] = useState<DemoSection>('general')
    const [currency, setCurrency] = useState<'USD' | 'ARS'>('USD')
    const [privacy, setPrivacy] = useState(false)
    const [fx, setFx] = useState('mep')
    const [risk, setRisk] = useState<'conservador' | 'moderado' | 'agresivo'>('moderado')
    const [autoRenew, setAutoRenew] = useState(true)
    const [showCancelConfirm, setShowCancelConfirm] = useState(false)
    const [backup, setBackup] = useState(true)
    const [demoFeedback, setDemoFeedback] = useState<string | null>(null)

    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] px-4 sm:px-8 py-10">
            <div className="mx-auto max-w-5xl space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="pv2-editorial text-3xl text-[var(--pv2-ink-strong)] mb-1.5">
                            Configuración de tu cuenta
                        </h1>
                        <p className="text-sm text-[var(--pv2-muted)]">
                            Preferencias, suscripción PRO, exportación de datos y registro auditado de tu actividad.
                        </p>
                    </div>
                    <Link
                        href="/dashmock"
                        className="pv2-btn-secondary text-xs font-semibold px-4 py-2 rounded-full inline-flex items-center"
                    >
                        Volver a la demo
                    </Link>
                </div>

                {demoFeedback && (
                    <div className="rounded-xl border border-[var(--pv2-accent-border)] bg-[var(--pv2-accent-soft)] px-4 py-2.5 text-xs text-[var(--pv2-positive)] flex items-center justify-between gap-3">
                        <span>{demoFeedback}</span>
                        <button
                            type="button"
                            onClick={() => setDemoFeedback(null)}
                            className="pv2-mono text-[11px] underline cursor-pointer"
                        >
                            Cerrar
                        </button>
                    </div>
                )}

                <nav aria-label="Secciones de configuración" className="lg:hidden pv2-no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                    {DEMO_SECTIONS.map((sec) => {
                        const Icon = sec.icon
                        const active = activeSection === sec.id
                        return (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => setActiveSection(sec.id)}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs whitespace-nowrap border cursor-pointer shrink-0 ${
                                    active
                                        ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                        : 'bg-[#101312] text-[var(--pv2-muted)] border-[var(--pv2-line)]'
                                }`}
                            >
                                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{sec.label}</span>
                            </button>
                        )
                    })}
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <aside className="hidden lg:block lg:col-span-4 pv2-dash-panel p-2.5 space-y-1">
                        {DEMO_SECTIONS.map((sec) => {
                            const Icon = sec.icon
                            const active = activeSection === sec.id
                            return (
                                <button
                                    key={sec.id}
                                    type="button"
                                    onClick={() => setActiveSection(sec.id)}
                                    className={`w-full flex items-start gap-3 px-3.5 py-3 rounded-xl text-left border transition-colors cursor-pointer ${
                                        active
                                            ? 'bg-white/[0.075] border-white/[0.12] text-[var(--pv2-ink-strong)]'
                                            : 'border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.03]'
                                    }`}
                                >
                                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-[var(--pv2-accent)]' : ''}`} aria-hidden="true" />
                                    <div className="min-w-0">
                                        <p className="text-[13px] font-semibold leading-tight">{sec.label}</p>
                                        <p className="text-[11px] text-[var(--pv2-faint)] mt-0.5">{sec.desc}</p>
                                    </div>
                                </button>
                            )
                        })}
                    </aside>

                    <div className="lg:col-span-8 space-y-5 min-w-0">
                        {activeSection === 'general' && (
                            <>
                                <section className="pv2-dash-panel p-6 flex items-center gap-4">
                                    <div className="w-11 h-11 rounded-full bg-white/[0.08] border border-white/[0.14] text-[var(--pv2-ink-strong)] flex items-center justify-center font-semibold shrink-0">
                                        I
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[var(--pv2-ink-strong)] font-semibold">usuario@ejemplo.com</p>
                                        <p className="text-xs text-[var(--pv2-positive)] pv2-mono mt-0.5">Plan PRO · Portafolio Principal</p>
                                    </div>
                                </section>

                                <section className="pv2-dash-panel divide-y divide-[var(--pv2-line)]">
                                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Moneda base</h2>
                                            <p className="text-xs text-[var(--pv2-muted)]">Moneda en la que se expresan patrimonio y resultados.</p>
                                        </div>
                                        <div className="inline-flex rounded-xl bg-black/45 p-1 border border-[var(--pv2-line)] w-fit">
                                            {(['USD', 'ARS'] as const).map((opt) => (
                                                <button
                                                    key={opt}
                                                    type="button"
                                                    onClick={() => setCurrency(opt)}
                                                    className={`px-4 py-1.5 rounded-lg pv2-mono text-xs cursor-pointer ${
                                                        currency === opt ? 'bg-[#f8faf8] text-[#080a09] font-semibold' : 'text-[var(--pv2-muted)]'
                                                    }`}
                                                >
                                                    {opt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Dólar de referencia</h2>
                                            <p className="text-xs text-[var(--pv2-muted)]">Cotización usada para conversiones ARS/USD.</p>
                                        </div>
                                        <select
                                            aria-label="Dólar de referencia"
                                            value={fx}
                                            onChange={(e) => setFx(e.target.value)}
                                            className="min-h-[38px] rounded-xl bg-[#090c0b] border border-[var(--pv2-line-strong)] px-3 py-1.5 text-xs text-[var(--pv2-ink-strong)]"
                                        >
                                            <option value="mep">Dólar MEP</option>
                                            <option value="ccl">Dólar CCL</option>
                                            <option value="blue">Dólar Blue</option>
                                            <option value="oficial">Dólar Oficial</option>
                                            <option value="cripto">Dólar Cripto</option>
                                        </select>
                                    </div>

                                    <div className="p-5 flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            {privacy ? <EyeOff className="w-4 h-4 text-[var(--pv2-ink)]" /> : <Eye className="w-4 h-4 text-[var(--pv2-ink)]" />}
                                            <div>
                                                <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Modo Privacidad</h2>
                                                <p className="text-xs text-[var(--pv2-muted)]">Oculta montos al compartir pantalla (Alt+P).</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={privacy}
                                            aria-label="Modo Privacidad"
                                            onClick={() => setPrivacy((p) => !p)}
                                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full cursor-pointer ${
                                                privacy ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                            }`}
                                        >
                                            <span className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${privacy ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                        </button>
                                    </div>
                                </section>

                                <section className="pv2-dash-panel p-5 space-y-3">
                                    <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Perfil de riesgo</h2>
                                    <div className="grid grid-cols-3 gap-2.5">
                                        {([
                                            { id: 'conservador', label: 'Conservador', icon: Shield },
                                            { id: 'moderado', label: 'Moderado', icon: Scale },
                                            { id: 'agresivo', label: 'Agresivo', icon: TrendingUp },
                                        ] as const).map((r) => {
                                            const Icon = r.icon
                                            const active = risk === r.id
                                            return (
                                                <button
                                                    key={r.id}
                                                    type="button"
                                                    onClick={() => setRisk(r.id)}
                                                    className={`p-3 rounded-xl border text-left space-y-1 cursor-pointer ${
                                                        active
                                                            ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-ink-strong)]'
                                                            : 'bg-white/[0.02] border-[var(--pv2-line)] text-[var(--pv2-muted)]'
                                                    }`}
                                                >
                                                    <Icon className="w-4 h-4" aria-hidden="true" />
                                                    <p className="text-xs font-semibold">{r.label}</p>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </section>

                                <EffectsSetting />
                            </>
                        )}

                        {activeSection === 'billing' && (
                            <section className="pv2-dash-stage p-6 space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-[var(--pv2-accent-soft)] border border-[var(--pv2-accent-border)] flex items-center justify-center text-[var(--pv2-accent)]">
                                            <Crown className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-base font-semibold text-[var(--pv2-ink-strong)]">PRAGMA PRO (Demo)</h2>
                                            <p className="text-xs text-[var(--pv2-muted)]">
                                                {autoRenew ? 'Renovación automática activa vía Mercado Pago.' : 'Renovación cancelada (simulación).'}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`pv2-mono text-[11px] font-semibold px-2.5 py-1 rounded-full ${autoRenew ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]' : 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'}`}>
                                        {autoRenew ? 'ACTIVA' : 'CANCELADA'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="pv2-dash-well p-3.5 space-y-1">
                                        <span className="text-[11px] text-[var(--pv2-faint)] flex items-center gap-1"><Clock className="w-3 h-3" /> Próximo cobro</span>
                                        <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">13 ene 2027</p>
                                    </div>
                                    <div className="pv2-dash-well p-3.5 space-y-1">
                                        <span className="text-[11px] text-[var(--pv2-faint)] flex items-center gap-1"><CreditCard className="w-3 h-3" /> Método</span>
                                        <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">Mercado Pago</p>
                                    </div>
                                </div>

                                {autoRenew && !showCancelConfirm && (
                                    <button
                                        type="button"
                                        onClick={() => setShowCancelConfirm(true)}
                                        className="px-4 py-2 rounded-xl border border-red-500/35 bg-[var(--pv2-negative-soft)] text-xs font-semibold text-[var(--pv2-negative)] inline-flex items-center gap-2 cursor-pointer"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        <span>Cancelar renovación automática</span>
                                    </button>
                                )}

                                {showCancelConfirm && (
                                    <div className="rounded-xl border border-red-500/35 bg-red-950/20 p-4 space-y-3">
                                        <p className="text-xs text-[var(--pv2-ink-strong)]">¿Confirmar cancelación demo? Seguís conservando PRO hasta finalizar el período.</p>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setAutoRenew(false)
                                                    setShowCancelConfirm(false)
                                                    setDemoFeedback('Simulación: renovación automática cancelada sin perder acceso hasta el vencimiento.')
                                                }}
                                                className="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                            >
                                                Confirmar baja
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowCancelConfirm(false)}
                                                className="pv2-btn-secondary px-3.5 py-1.5 rounded-lg text-xs cursor-pointer"
                                            >
                                                Volver
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </section>
                        )}

                        {activeSection === 'data' && (
                            <section className="pv2-dash-panel p-6 space-y-4">
                                <h2 className="text-base font-semibold text-[var(--pv2-ink-strong)]">Exportación de cartera</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {[
                                        { label: 'Operaciones .CSV', icon: FileSpreadsheet },
                                        { label: 'Respaldo .JSON', icon: Download },
                                        { label: 'Diagnóstico .XLSX', icon: FileText },
                                    ].map((exp) => {
                                        const Icon = exp.icon
                                        return (
                                            <button
                                                key={exp.label}
                                                type="button"
                                                onClick={() => setDemoFeedback(`En producción se descarga "${exp.label}" con tus operaciones reales.`)}
                                                className="pv2-dash-well p-4 text-left hover:border-white/20 cursor-pointer space-y-1.5"
                                            >
                                                <Icon className="w-4 h-4 text-[var(--pv2-positive)]" />
                                                <p className="text-xs font-semibold text-[var(--pv2-ink-strong)]">{exp.label}</p>
                                            </button>
                                        )
                                    })}
                                </div>
                                <div className="pv2-dash-well p-4 flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-semibold text-[var(--pv2-ink-strong)]">Backup automático mensual</p>
                                        <p className="text-xs text-[var(--pv2-muted)]">Envío mensual por email en formato CSV.</p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={backup}
                                        aria-label="Backup automático mensual"
                                        onClick={() => setBackup((b) => !b)}
                                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full cursor-pointer ${
                                            backup ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                        }`}
                                    >
                                        <span className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${backup ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                    </button>
                                </div>
                            </section>
                        )}

                        {activeSection === 'activity' && (
                            <section className="pv2-dash-panel p-6 space-y-3">
                                <h2 className="text-base font-semibold text-[var(--pv2-ink-strong)]">Bitácora de ejemplo</h2>
                                {[
                                    { title: 'Compra · SPY (15 u.)', badge: 'Operación', date: 'Hoy' },
                                    { title: 'Pago Mercado Pago · PRO Mensual', badge: 'Pagado', date: '10 dic 2026' },
                                    { title: 'Exportación .CSV', badge: 'Export', date: '04 dic 2026' },
                                ].map((row) => (
                                    <div key={row.title} className="pv2-dash-well p-3.5 flex items-center justify-between gap-3 text-xs">
                                        <div className="flex items-center gap-2.5">
                                            <CheckCircle2 className="w-4 h-4 text-[var(--pv2-positive)] shrink-0" />
                                            <span className="font-semibold text-[var(--pv2-ink-strong)]">{row.title}</span>
                                        </div>
                                        <span className="pv2-mono text-[var(--pv2-faint)]">{row.date}</span>
                                    </div>
                                ))}
                            </section>
                        )}

                        {activeSection === 'account' && (
                            <section className="rounded-2xl border border-red-500/30 bg-red-950/15 p-6 space-y-3">
                                <h2 className="text-base font-semibold text-[var(--pv2-negative)]">Eliminación definitiva de cuenta</h2>
                                <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                                    En una cuenta real podés cancelar tu suscripción y borrar de forma atómica tu perfil, portafolios y operaciones cumpliendo con la Ley 25.326.
                                </p>
                                <Link href="/auth" className="pv2-btn-white px-4 py-2 rounded-xl text-xs font-semibold inline-block">
                                    Crear cuenta real
                                </Link>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
