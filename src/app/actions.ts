'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export async function persistPrivacyMode(mode: boolean) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('profiles').upsert({ id: user.id, privacy_mode: mode }, { onConflict: 'id' })

    if (error) {
        console.error('persistPrivacyMode error:', error)
    }
    revalidatePath('/dashboard')
}
