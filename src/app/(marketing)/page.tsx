import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import LandingPage from '@/components/landing-page'
import { getPublicPricingSettings } from '@/lib/pricing'

export default async function Home() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
        redirect('/dashboard')
    }

    const pricing = await getPublicPricingSettings()

    return <LandingPage pricing={pricing} />
}
