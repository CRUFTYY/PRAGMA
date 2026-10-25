'use client'

import { useActionState } from 'react'
import { Loader2 } from 'lucide-react'
import { acceptLegalTerms, declineLegalTerms, type AcceptState } from './actions'

const linkCls = 'text-white underline underline-offset-4 hover:decoration-white decoration-white/40'

export function AcceptForm() {
    const [state, action, pending] = useActionState<AcceptState, FormData>(acceptLegalTerms, {})

    return (
        <>
            <form action={action} className="mt-8 space-y-4">
                <label htmlFor="terms" className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed cursor-pointer">
                    <input id="terms" name="terms" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-emerald-500" />
                    <span>
                        Acepto los <a href="/legal/terminos" target="_blank" className={linkCls}>Términos y Condiciones</a> y la{' '}
                        <a href="/legal/privacidad" target="_blank" className={linkCls}>Política de Privacidad</a>.
                    </span>
                </label>
                <label htmlFor="age" className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed cursor-pointer">
                    <input id="age" name="age" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-emerald-500" />
                    <span>Tengo 18 años o más.</span>
                </label>
                <p className="text-xs text-zinc-400 leading-relaxed">
                    PRAGMA.investments es una herramienta de análisis. No brinda asesoramiento financiero: las decisiones de inversión son tuyas.
                </p>

                {state.error && (
                    <p role="alert" className="rounded-xl border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-3 text-sm text-[var(--color-danger-light)]">
                        {state.error}
                    </p>
                )}

                <button type="submit" disabled={pending}
                    className="inline-flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-60">
                    {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    {pending ? 'Guardando…' : 'Aceptar y continuar'}
                </button>
            </form>
            <form action={declineLegalTerms} className="mt-3">
                <button type="submit" className="w-full min-h-11 text-sm text-zinc-400 hover:text-white transition-colors">
                    No acepto, cerrar sesión
                </button>
            </form>
        </>
    )
}
