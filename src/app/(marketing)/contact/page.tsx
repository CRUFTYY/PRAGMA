'use client'

import { useActionState, useEffect } from 'react'
import { Check, Loader2, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { sileo as toast } from 'sileo'
import { submitContactForm, ContactFormState } from './actions'

const initialState: ContactFormState = {
    message: '',
    success: undefined,
}

export default function ContactPage() {
    const [state, formAction, pending] = useActionState(submitContactForm, initialState)

    useEffect(() => {
        if (state.success === true) {
            toast.success({ title: state.message || 'Mensaje enviado correctamente' })
        } else if (state.success === false) {
            toast.error({ title: state.message || 'Hubo un error al enviar el formulario' })
        }
    }, [state])

    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] pt-28 pb-24 px-5 sm:px-8">
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                {/* Columna editorial izquierda */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="space-y-3">
                        <h1 className="pv2-editorial text-4xl sm:text-5xl text-[var(--pv2-ink-strong)] tracking-[-0.025em] leading-[1.06]">
                            Contacto directo
                        </h1>
                        <p className="text-sm sm:text-base text-[var(--pv2-muted)] leading-relaxed">
                            Soporte técnico, consultas sobre el Plan PRO, auditorías de fórmulas financieras o ejercicio de derechos de datos.
                        </p>
                    </div>

                    <div className="pv2-dash-panel divide-y divide-[var(--pv2-line)] text-sm">
                        <div className="p-5 space-y-1">
                            <p className="pv2-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pv2-faint)]">
                                Correo oficial
                            </p>
                            <a
                                href="mailto:help.pragma@gmail.com"
                                className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)] hover:text-[var(--pv2-accent)] transition-colors inline-flex items-center gap-1.5"
                            >
                                <span>help.pragma@gmail.com</span>
                                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                        </div>
                        <div className="p-5 space-y-1">
                            <p className="pv2-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pv2-faint)]">
                                Jurisdicción y operación
                            </p>
                            <p className="text-sm text-[var(--pv2-ink)]">República Argentina · Operación remota</p>
                        </div>
                        <div className="p-5 space-y-2">
                            <p className="pv2-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pv2-faint)]">
                                Accesos rápidos
                            </p>
                            <div className="flex flex-wrap gap-3 text-xs">
                                <Link href="/faq" className="text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] underline underline-offset-4">
                                    Preguntas frecuentes
                                </Link>
                                <Link href="/legal/reembolsos" className="text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] underline underline-offset-4">
                                    Arrepentimiento
                                </Link>
                                <Link href="/legal/seguridad" className="text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] underline underline-offset-4">
                                    Seguridad
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Formulario Obsidian */}
                <div className="lg:col-span-7 pv2-dash-panel p-6 sm:p-8">
                    {state.success ? (
                        <div className="py-12 text-center space-y-4">
                            <div className="w-12 h-12 rounded-xl bg-[var(--pv2-positive-soft)] border border-[var(--pv2-accent-border)] flex items-center justify-center mx-auto text-[var(--pv2-positive)]">
                                <Check className="w-6 h-6" aria-hidden="true" />
                            </div>
                            <h2 className="pv2-editorial text-2xl text-[var(--pv2-ink-strong)]">
                                Mensaje recibido
                            </h2>
                            <p className="text-sm text-[var(--pv2-muted)] max-w-sm mx-auto leading-relaxed">
                                Registramos tu consulta y te responderemos a la brevedad al correo que indicaste.
                            </p>
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="pv2-btn-secondary px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                            >
                                Enviar otra consulta
                            </button>
                        </div>
                    ) : (
                        <form action={formAction} className="space-y-5">
                            <div className="pb-4 border-b border-[var(--pv2-line)]">
                                <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                    Escribinos un mensaje
                                </h2>
                                <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                    Si reportás un error de cálculo o cotización, indicá el ticker y el exchange.
                                </p>
                            </div>

                            <fieldset disabled={pending} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label htmlFor="contact-name" className="text-xs text-[var(--pv2-muted)] block">
                                            Nombre
                                        </label>
                                        <input
                                            id="contact-name"
                                            type="text"
                                            name="name"
                                            required
                                            maxLength={60}
                                            placeholder="Tu nombre"
                                            className="w-full min-h-[42px] rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] px-3.5 py-2 text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                        />
                                        {state.errors?.name && (
                                            <p className="text-[var(--pv2-negative)] text-xs">{state.errors.name[0]}</p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="contact-email" className="text-xs text-[var(--pv2-muted)] block">
                                            Email
                                        </label>
                                        <input
                                            id="contact-email"
                                            type="email"
                                            name="email"
                                            required
                                            maxLength={100}
                                            placeholder="tu@email.com"
                                            className="w-full min-h-[42px] rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] px-3.5 py-2 text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                        />
                                        {state.errors?.email && (
                                            <p className="text-[var(--pv2-negative)] text-xs">{state.errors.email[0]}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="contact-subject" className="text-xs text-[var(--pv2-muted)] block">
                                        Asunto
                                    </label>
                                    <input
                                        id="contact-subject"
                                        type="text"
                                        name="subject"
                                        required
                                        maxLength={120}
                                        placeholder="Soporte técnico, Plan PRO o sugerencia"
                                        className="w-full min-h-[42px] rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] px-3.5 py-2 text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                    />
                                    {state.errors?.subject && (
                                        <p className="text-[var(--pv2-negative)] text-xs">{state.errors.subject[0]}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="contact-message" className="text-xs text-[var(--pv2-muted)] block">
                                        Mensaje
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        name="message"
                                        required
                                        rows={5}
                                        maxLength={2000}
                                        placeholder="Contanos en qué te podemos ayudar…"
                                        className="w-full rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] px-3.5 py-2.5 text-sm text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)] resize-y"
                                    />
                                    {state.errors?.message && (
                                        <p className="text-[var(--pv2-negative)] text-xs">{state.errors.message[0]}</p>
                                    )}
                                </div>

                                <div className="flex items-start gap-3 pt-1">
                                    <input
                                        type="checkbox"
                                        id="rgpd-consent"
                                        required
                                        className="mt-1 w-4 h-4 rounded border border-[var(--pv2-line-strong)] bg-black/50 accent-[var(--pv2-accent)] cursor-pointer"
                                    />
                                    <label htmlFor="rgpd-consent" className="text-xs text-[var(--pv2-muted)] leading-relaxed cursor-pointer">
                                        Leí y acepto la{' '}
                                        <Link href="/legal/privacidad" className="text-[var(--pv2-ink-strong)] hover:text-[var(--pv2-accent)] underline underline-offset-4">
                                            Política de Privacidad
                                        </Link>{' '}
                                        para el tratamiento de esta consulta.
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={pending}
                                    className="w-full min-h-[44px] rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {pending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                                    <span>{pending ? 'Enviando mensaje…' : 'Enviar mensaje'}</span>
                                </button>
                            </fieldset>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
