'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase-server'
import { LEGAL_TERMS_VERSION } from '@/lib/legal/registry'

export type AcceptState = { error?: string }

export async function acceptLegalTerms(_prev: AcceptState, formData: FormData): Promise<AcceptState> {
    if (formData.get('terms') !== 'on') {
        return { error: 'Para usar la plataforma necesitás aceptar los Términos y la Política de Privacidad.' }
    }
    if (formData.get('age') !== 'on') {
        return { error: 'La plataforma es solo para mayores de 18 años.' }
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth')

    // Evidencia de aceptación: qué versión y cuándo (ISO, UTC).
    const { error } = await supabase.auth.updateUser({
        data: {
            legal_terms_version: LEGAL_TERMS_VERSION,
            legal_terms_accepted_at: new Date().toISOString(),
        },
    })
    if (error) {
        console.error('acceptLegalTerms:', error.message)
        return { error: 'No pudimos guardar tu aceptación. Intentá de nuevo en unos segundos.' }
    }

    redirect('/dashboard')
}

export async function declineLegalTerms() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/')
}
