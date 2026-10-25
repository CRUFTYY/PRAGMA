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
        <div className="min-h-screen bg-app flex items-center justify-center px-6">
            <div className="w-full max-w-sm text-center space-y-8">
                <div className="flex flex-col items-center gap-3">
                    <Image src="/logo.svg" alt="PRAGMA.investments" width={48} height={48} />
                    <div>
                        <h1 className="text-xl font-bold text-white tracking-tight">
                            PRAGMA<span className="text-zinc-500 font-medium text-base">.investments</span>
                        </h1>
                        <p className="text-xs text-zinc-500 uppercase tracking-widest mt-0.5">Capital Governance</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <h2 className="text-2xl font-bold text-white">Acceder a tu cuenta</h2>
                    <p className="text-sm text-zinc-400">
                        Accedé a tu cuenta o creá una nueva. No conectamos cuentas financieras.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-4">
                    <AuthButton />
                    <p className="text-xs text-zinc-400 max-w-[280px] leading-relaxed">
                        Al crear tu cuenta te pediremos aceptar los{' '}
                        <Link href="/legal/terminos" className="text-zinc-300 hover:text-white underline underline-offset-2">Términos</Link>
                        {' '}y la{' '}
                        <Link href="/legal/privacidad" className="text-zinc-300 hover:text-white underline underline-offset-2">Política de Privacidad</Link>.
                    </p>
                </div>
            </div>
        </div>
    )
}
