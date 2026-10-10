import { MockLockedPage } from '@/app/dashmock/_components/mock-locked-page'

export default function MockAddTransactionPage() {
    return (
        <MockLockedPage
            title="Empezá a construir tu Portafolio"
            description="El motor de PRAGMA.investments necesita conocer tus operaciones para poder auditar tu gobernanza de capital. Ingresá tus compras, ventas y dividendos para tener visibilidad total sobre tu riesgo."
            ctaLabel="Crear cuenta en PRAGMA.investments"
        />
    )
}
