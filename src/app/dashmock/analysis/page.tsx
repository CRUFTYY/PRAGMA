import { MockLockedPage } from '@/app/dashmock/_components/mock-locked-page'

export default function MockAnalysisPage() {
    return (
        <MockLockedPage
            title="Mercados y Análisis Profesional"
            description={
                <>
                    Esta es una vista previa del <strong>Mercado de Valores</strong> y <strong>Cripto</strong> en tiempo real.
                    Para acceder a las métricas avanzadas, gráficos heurísticos y radares de análisis, creá tu cuenta en PRAGMA.investments ahora mismo.
                </>
            }
            ctaLabel="Registrate Gratis"
        />
    )
}
