import { MockLockedPage } from '@/app/dashmock/_components/mock-locked-page'
import { EffectsSetting } from '@/components/dashboard/effects-setting'

export default function MockSettingsPage() {
    return (
        <>
            <MockLockedPage
                title="Configuración de tu cuenta"
                description="Elegí moneda base, privacidad de valores, alertas por email y preferencias del dashboard. Disponible al crear tu cuenta."
            />
            {/* Ajuste del dispositivo, no de la cuenta: disponible también en la demo */}
            <div className="mx-auto mt-10 max-w-xl">
                <EffectsSetting />
            </div>
        </>
    )
}
