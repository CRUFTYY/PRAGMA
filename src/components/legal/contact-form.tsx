'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { submitLegalForm, type LegalFormState } from '@/app/(marketing)/legal/actions'
import { LEGAL_FORMS, type LegalFormField } from '@/lib/legal/forms'
import { LEGAL_EMAIL, RESPONSE_TIME, type LegalFormType } from '@/lib/legal/registry'
import { cn } from '@/lib/utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const inputCls =
    'w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-base text-white placeholder:text-zinc-500 transition-colors focus:outline-none focus-visible:border-white/40 focus-visible:ring-2 focus-visible:ring-white/20'

function validate(f: LegalFormField, v: string): string | undefined {
    if (f.required && !v) return f.type === 'checkbox' ? 'Necesitamos esta declaración para tramitar el reporte.' : 'Completá este campo.'
    if (v.length > f.maxLength) return `Máximo ${f.maxLength} caracteres.`
    if (f.type === 'email' && v && !EMAIL_RE.test(v)) return 'Revisá el email: parece incompleto.'
}

export function ContactForm({ type }: { type: LegalFormType }) {
    const config = LEGAL_FORMS[type]
    const responseTime = config.responseTime ?? RESPONSE_TIME
    const [state, action, pending] = useActionState<LegalFormState, FormData>(submitLegalForm, { status: 'idle' })
    const [clientErrors, setClientErrors] = useState<Record<string, string | undefined>>({})
    const successRef = useRef<HTMLDivElement>(null)

    const errorFor = (name: string) => clientErrors[name] ?? (name in clientErrors ? undefined : state.errors?.[name])

    useEffect(() => {
        if (state.status === 'success') successRef.current?.focus()
    }, [state.status])

    const onBlur = (f: LegalFormField) => (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const v = e.currentTarget instanceof HTMLInputElement && e.currentTarget.type === 'checkbox'
            ? (e.currentTarget.checked ? 'on' : '')
            : e.currentTarget.value.trim()
        setClientErrors((prev) => ({ ...prev, [f.name]: validate(f, v) }))
    }

    if (state.status === 'success') {
        return (
            <div ref={successRef} tabIndex={-1} role="status" className="legal-form-panel focus:outline-none">
                <CheckCircle2 className="h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-semibold text-white">Recibimos tu solicitud</h2>
                <p className="mt-2 text-zinc-300">
                    Tu número de caso es <span className="font-mono text-white">{state.caseId}</span>. Te enviamos una copia por email.
                    Responderemos en un plazo de {responseTime}.
                </p>
            </div>
        )
    }

    const describedBy = (name: string, hint?: string) =>
        [hint ? `${type}-${name}-hint` : null, errorFor(name) ? `${type}-${name}-error` : null].filter(Boolean).join(' ') || undefined

    return (
        <section aria-labelledby={`${type}-form-title`} className="legal-form-panel">
            <h2 id={`${type}-form-title`} className="text-lg font-semibold text-white">{config.title}</h2>
            <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{config.intro}</p>

            <form
                action={action}
                noValidate
                className="mt-6 space-y-5"
                onSubmit={(e) => {
                    const fd = new FormData(e.currentTarget)
                    const next: Record<string, string | undefined> = {}
                    for (const f of config.fields) next[f.name] = validate(f, String(fd.get(f.name) ?? '').trim())
                    next.privacy = fd.get('privacy') === 'on' ? undefined : 'Necesitamos que aceptes la Política de Privacidad para responderte.'
                    if (!Object.values(next).some(Boolean)) {
                        // Válido en cliente: que manden los errores del servidor.
                        setClientErrors({})
                    } else {
                        setClientErrors(next)
                        e.preventDefault()
                        const first = Object.keys(next).find((k) => next[k])
                        e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
                    }
                }}
            >
                <input type="hidden" name="formType" value={type} />
                {/* Honeypot: oculto para personas y lectores de pantalla. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>Sitio web<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
                </div>

                {config.fields.map((f) => {
                    const id = `${type}-${f.name}`
                    const err = errorFor(f.name)
                    const common = {
                        id,
                        name: f.name,
                        required: f.required,
                        'aria-invalid': err ? true : undefined,
                        'aria-describedby': describedBy(f.name, f.hint),
                        onBlur: onBlur(f),
                    }
                    if (f.type === 'checkbox') {
                        return (
                            <div key={f.name}>
                                <label htmlFor={id} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed cursor-pointer">
                                    <input {...common} type="checkbox" defaultChecked={state.values?.[f.name] === 'on'} className="mt-1 h-4 w-4 shrink-0 accent-emerald-500" />
                                    <span>{f.label}</span>
                                </label>
                                {err && <p id={`${id}-error`} className="mt-1.5 text-sm text-[var(--color-danger)]">{err}</p>}
                            </div>
                        )
                    }
                    return (
                        <div key={f.name}>
                            <label htmlFor={id} className="block text-sm font-medium text-zinc-200">
                                {f.label}
                                {!f.required && <span className="ml-1.5 font-normal text-zinc-500">(opcional)</span>}
                            </label>
                            {f.hint && <p id={`${id}-hint`} className="mt-1 text-xs text-zinc-400">{f.hint}</p>}
                            <div className="mt-2">
                                {f.type === 'textarea' ? (
                                    <textarea {...common} rows={5} maxLength={f.maxLength} placeholder={f.placeholder} defaultValue={state.values?.[f.name]}
                                        className={cn(inputCls, 'resize-y min-h-32', err ? 'border-[var(--color-danger-border)]' : 'border-white/10')} />
                                ) : f.type === 'select' ? (
                                    <select {...common} defaultValue={state.values?.[f.name] ?? ''}
                                        className={cn(inputCls, 'appearance-none', err ? 'border-[var(--color-danger-border)]' : 'border-white/10')}>
                                        <option value="" disabled>Elegí una opción</option>
                                        {f.options?.map((o) => <option key={o} value={o} className="bg-zinc-900">{o}</option>)}
                                    </select>
                                ) : (
                                    <input {...common} type={f.type} maxLength={f.maxLength} placeholder={f.placeholder} defaultValue={state.values?.[f.name]}
                                        autoComplete={f.type === 'email' ? 'email' : f.name === 'name' ? 'name' : undefined}
                                        className={cn(inputCls, err ? 'border-[var(--color-danger-border)]' : 'border-white/10')} />
                                )}
                            </div>
                            {err && <p id={`${id}-error`} className="mt-1.5 text-sm text-[var(--color-danger)]">{err}</p>}
                        </div>
                    )
                })}

                <div>
                    <label htmlFor={`${type}-privacy`} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed cursor-pointer">
                        <input id={`${type}-privacy`} name="privacy" type="checkbox" required
                            aria-invalid={errorFor('privacy') ? true : undefined}
                            aria-describedby={errorFor('privacy') ? `${type}-privacy-error` : undefined}
                            className="mt-1 h-4 w-4 shrink-0 accent-emerald-500" />
                        <span>
                            Leí la <Link href="/legal/privacidad" className="text-white underline underline-offset-4">Política de Privacidad</Link> y acepto que usen estos datos solo para responder esta solicitud.
                        </span>
                    </label>
                    {errorFor('privacy') && <p id={`${type}-privacy-error`} className="mt-1.5 text-sm text-[var(--color-danger)]">{errorFor('privacy')}</p>}
                </div>

                {state.status === 'error' && state.message && (
                    <p role="alert" className="rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger-light)]">
                        {state.message}
                    </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 pt-1">
                    <button type="submit" disabled={pending}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-60">
                        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                        {pending ? 'Enviando…' : config.submitLabel}
                    </button>
                    <p className="text-xs text-zinc-400">
                        Responderemos en un plazo de {responseTime}. También podés escribir a{' '}
                        <a href={`mailto:${LEGAL_EMAIL}?subject=${encodeURIComponent(config.subjectPrefix)}`} className="text-zinc-200 underline underline-offset-4">{LEGAL_EMAIL}</a>.
                    </p>
                </div>
            </form>
        </section>
    )
}
