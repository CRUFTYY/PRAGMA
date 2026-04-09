import PricingSection from '@/components/ui/pricing-section'
import { createClient } from '@/lib/supabase-server'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Planes — PRAGMA.investments',
    description: 'Gobernanza financiera para todos. Desde el inversor individual hasta la gestora institucional.',
}

export default async function PricingPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let isPro = false
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('is_pro')
            .eq('id', user.id)
            .single()
        isPro = profile?.is_pro ?? false
    }

    return (
        <div className="min-h-screen bg-[#050505]">
            <PricingSection isLoggedIn={!!user} isPro={isPro} />
        </div>
    )
}
