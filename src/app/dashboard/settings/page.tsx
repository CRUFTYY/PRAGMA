import { createClient } from '@/lib/supabase-server'
import { SettingsForm } from './settings-form'

export default async function SettingsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    // Migración a Supabase para mayor estabilidad en producción
    let profile = null
    try {
        const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single()
        profile = data
    } catch (e) {
        console.error("Settings: Error al cargar perfil desde Supabase", e)
    }

    return (
        <div className="max-w-3xl mx-auto space-y-[var(--space-10)] relative z-10 px-4 md:px-0">
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="mb-[var(--space-10)] relative">
                <h1 className="text-4xl md:text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-600">
                    Configuración
                </h1>
                <p className="text-[var(--text-secondary)] mt-3 max-w-lg text-sm md:text-base leading-relaxed">
                    Gestiona tus suscripciones, preferencias de telemetría y controla tu huella de datos institucionales.
                </p>
            </div>

            <SettingsForm initialTelemetry={profile?.telemetry_enabled ?? true} profile={profile} />
        </div>
    )
}
