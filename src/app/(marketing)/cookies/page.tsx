import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Cookies',
    description: 'Información sobre el uso de cookies en PRAGMA.investments.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Cookies</h1>
                    <p className="text-zinc-400 text-lg">Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                <div className="space-y-8 text-zinc-300 leading-relaxed font-light text-justify">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Definición y Alcance Tecnológico</h2>
                        <p>
                            Una cookie es un vector de datos de pequeña escala que se almacena en el terminal del usuario. En <span className="text-white font-medium">PRAGMA.investments</span>, utilizamos cookies y tecnologías de rastreo (Local Storage, Session Tokens) para asegurar la persistencia de la sesión y la integridad de los cálculos financieros en tiempo real.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Inventario de Cookies y Almacenamiento</h2>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400 text-sm">
                            <li>
                                <strong className="text-white">Cookies de Sesión Crítica (Propias):</strong> Indispensables para la autenticación vía Supabase JWT. Sin estas cookies, el acceso al dashboard y la protección RLS quedan inhabilitados.
                            </li>
                            <li>
                                <strong className="text-white">Cookies de Preferencia:</strong> Almacenan localmente ajustes de moneda base (USD/ARS) y preferencias de visualización del Simulador para evitar la re-configuración constante.
                            </li>
                            <li>
                                <strong className="text-white">Cookies de Analítica de Rendimiento (Vercel/Third-party):</strong> Recopilan de forma anónima métricas de carga y estabilidad del sistema. No se utilizan para la creación de perfiles publicitarios ni rastreo inter-sitio.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Gestión de Consentimiento Draconiano</h2>
                        <p>
                            El usuario reconoce que al interactuar con las herramientas complejas de la plataforma, el bloqueo de cookies técnicas resultará en la degradación total de la funcionalidad. No obstante, usted conserva el derecho de configurar su navegador para alertar o bloquear estos ficheros. 
                        </p>
                        <p className="mt-4 italic text-sm text-zinc-500">
                            Nota Legal: El vaciado de cookies no conlleva la eliminación de datos en nuestra infraestructura centralizada, proceso que debe gestionarse bajo los protocolos de la Política de Privacidad.
                        </p>
                    </section>
                </div>
                </div>
            </div>
        </div>
    )
}
