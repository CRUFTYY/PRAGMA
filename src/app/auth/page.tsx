import AuthButton from '@/components/auth-button'
import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'

export default async function AuthPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
        redirect('/dashboard')
    }

    return (
        <div className="min-h-screen bg-[var(--pv2-bg)] text-[var(--pv2-ink)] flex flex-col items-center justify-center px-4 sm:px-6 py-12">
            <div className="pv2-dash-stage w-full max-w-md p-8 sm:p-10 text-center space-y-8">
                <div className="flex flex-col items-center gap-3">
                    <Image src="/logo.svg" alt="PRAGMA.investments" width={44} height={44} />
                    <div>
                        <p className="text-lg font-semibold text-[var(--pv2-ink-strong)] tracking-tight">
                            PRAGMA<span className="text-[var(--pv2-muted)] font-normal text-sm">.investments</span>
                        </p>
                        <p className="text-[11px] pv2-mono text-[var(--pv2-faint)] uppercase tracking-[0.14em] mt-0.5">
                            Gobernanza de capital
                        </p>
                    </div>
                </div>

                <div className="space-y-2.5">
                    <h1 className="pv2-editorial text-3xl text-[var(--pv2-ink-strong)] leading-tight">
                        Acceder a tu cuenta
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] leading-relaxed">
                        Ingresá con Google o email. No conectamos cuentas bancarias ni comitentes.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-4">
                    <AuthButton />
                    <p className="text-xs text-[var(--pv2-muted)] max-w-[290px] leading-relaxed">
                        Al crear tu cuenta te pediremos aceptar los{' '}
                        <Link href="/legal/terminos" className="text-[var(--pv2-ink)] hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">Términos</Link>
                        {' '}y la{' '}
                        <Link href="/legal/privacidad" className="text-[var(--pv2-ink)] hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">Política de Privacidad</Link>.
                    </p>
                </div>

                <div className="pt-4 border-t border-[var(--pv2-line)]">
                    <Link
                        href="/"
                        className="text-xs pv2-mono text-[var(--pv2-faint)] hover:text-[var(--pv2-ink-strong)] transition-colors"
                    >
                        ← Volver al inicio
                    </Link>
                </div>
            </div>
        </div>
    )
}
