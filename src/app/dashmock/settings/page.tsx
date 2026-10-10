import { MockLockedPage } from '@/app/dashmock/_components/mock-locked-page'

export default function MockSettingsPage() {
    return (
        <MockLockedPage
            title="Configuración de tu cuenta"
            description="Elegí moneda base, privacidad de valores, alertas por email y preferencias del dashboard. Disponible al crear tu cuenta."
        />
    )
}
