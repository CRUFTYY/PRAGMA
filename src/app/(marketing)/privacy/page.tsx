import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Privacidad',
    description: 'Política de privacidad y manejo de datos de PRAGMA.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-blue-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Privacidad</h1>
                    <p className="text-zinc-400 text-lg">Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Recopilación de Información</h2>
                        <p className="mb-4">
                            En PRAGMA, recopilamos diferentes tipos de información con el objetivo de proporcionar y mejorar nuestro servicio de inteligencia narrativa y gobernanza de capital. Esta información incluye:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Datos de cuenta:</strong> Nombre de usuario, dirección de correo electrónico y credenciales de acceso generadas a través de proveedores externos (como Google o GitHub).</li>
                            <li><strong>Datos financieros:</strong> Información sobre carteras, transacciones agregadas, balances y simulaciones ingresadas voluntariamente en nuestra plataforma.</li>
                            <li><strong>Datos de uso:</strong> Interacciones con la interfaz, tiempo de sesión, y métricas de rendimiento anónimas.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Uso de la Información</h2>
                        <p className="mb-4">Utilizamos la información recopilada para múltiples propósitos:</p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Proveer, mantener y operar nuestra plataforma de análisis financiero.</li>
                            <li>Personalizar la experiencia del usuario mediante modelos predictivos y narrativos (“Coherence Radar”).</li>
                            <li>Mejorar el rendimiento del dashboard, solucionar problemas técnicos y auditar la seguridad.</li>
                            <li>Notificarte sobre cambios en nuestros servicios y políticas.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Protección y Seguridad de Datos</h2>
                        <p>
                            La seguridad de tus datos es nuestra prioridad fundamental. PRAGMA emplea medidas de seguridad de grado industrial, incluyendo el encriptado de información sensible tanto en tránsito (TLS/SSL) como en reposo (bases de datos seguras mediante Supabase y Políticas de Seguridad a Nivel de Fila o RLS). No obstante, es importante comprender que ningún método de transmisión por Internet o almacenamiento electrónico es 100% seguro.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Compartición de Datos</h2>
                        <p>
                            PRAGMA no vende, alquila ni comercializa tus datos personales o financieros a terceros. Solamente compartimos información en las siguientes situaciones:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4 text-zinc-400">
                            <li><strong>Proveedores de servicios:</strong> Entidades que nos asisten en la operación de la aplicación (ej. infraestructura cloud, servicios de autenticación).</li>
                            <li><strong>Requisitos Legales:</strong> Si es requerido por la ley aplicable, una orden judicial o procesos gubernamentales vinculantes.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Tus Derechos</h2>
                        <p>
                            Dependiendo de tu jurisdicción, tenés derecho a acceder, rectificar o eliminar tu información personal que poseemos. Podés gestionar tu cuenta y tus datos directamente desde el panel de configuración de PRAGMA o contactando con nosotros.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">6. Contacto</h2>
                        <p>
                            Si tenés alguna pregunta, inquietud o sugerencia respecto a nuestra Política de Privacidad, por favor escribinos a través de nuestra página de Contacto o enviá un correo a privacy@pragma-capital.com.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
