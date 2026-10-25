import type { Metadata } from 'next'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import { LEGAL_TERMS_VERSION } from '@/lib/legal/registry'
import { AcceptForm } from './accept-form'

export const metadata: Metadata = {
    title: 'Aceptar términos',
    robots: { index: false },
}

export default async function AcceptTermsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth')
    if (user.user_metadata?.legal_terms_version === LEGAL_TERMS_VERSION) redirect('/dashboard')

    // Si ya había aceptado una versión anterior, es una actualización.
    const isUpdate = Boolean(user.user_metadata?.legal_terms_version)

    return (
        <div className="min-h-screen bg-app flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md">
                <Image src="/logo.svg" alt="PRAGMA.investments" width={40} height={40} />
                <h1 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-white text-balance">
                    {isUpdate ? 'Actualizamos nuestros términos' : 'Antes de empezar'}
                </h1>
                <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                    {isUpdate
                        ? 'Cambiaron los Términos y la Política de Privacidad. Leelos y aceptalos para seguir usando tu cuenta.'
                        : 'Para crear tu cuenta necesitamos que aceptes cómo funciona la plataforma y cómo tratamos tus datos.'}
                </p>
                <AcceptForm />
            </div>
        </div>
    )
}
