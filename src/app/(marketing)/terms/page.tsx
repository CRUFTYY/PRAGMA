import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Términos de Servicio',
    description: 'Términos y condiciones de uso de PRAGMA.investments.',
}

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 border-b border-zinc-800 pb-8">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Términos de Servicio</h1>
                    <p className="text-zinc-400 text-lg">Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-10 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Aceptación Transversal y Persistente</h2>
                        <p className="mb-4 text-justify">
                            El acceso, registro, consulta de dashboards, carga de activos, simulaciones financieras o cualquier interacción con la infraestructura de <span className="text-white font-medium">PRAGMA.investments</span> constituye la aceptación expresa, irrevocable y vinculante de los presentes Términos de Servicio. 
                        </p>
                        <div className="p-4 rounded-lg bg-red-900/10 border border-red-500/20 text-sm text-zinc-400 font-medium">
                            <strong>EFECTO VINCULANTE GLOBAL:</strong> Esta aceptación rige, somete y se aplica de forma simultánea a cada una de las vistas, formularios, procesos de autenticación, transacciones financieras simuladas y endpoints de la plataforma, sin excepción alguna ni posibilidad de exclusión parcial. El uso continuado tras cualquier modificación constituye la aceptación de la nueva versión.
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Naturaleza del Servicio: Visualización vs. Asesoría</h2>
                        <p className="mb-4 text-justify">
                            La plataforma se define estrictamente como un sistema de **Gobernanza de Capital Sistémica** para la organización personal de datos. Se establece con carácter de orden público que:
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400 text-sm">
                            <li><strong className="text-white">Ausencia de Custodia:</strong> PRAGMA.investments no es una entidad financiera, no posee licencias de broker, no custodia fondos, no gestiona claves privadas de wallets ni realiza transacciones reales en mercados de valores o criptoactivos.</li>
                            <li><strong className="text-white">Exclusión de Asesoramiento:</strong> Ningún algoritmo, gráfico, métrica (Alpha, Sharpe, Drawdown) o simulación generada constituye una recomendación de inversión, oferta de venta o solicitud de compra de activos financieros.</li>
                            <li><strong className="text-white">Responsabilidad del Usuario:</strong> El usuario es el único responsable de la veracidad de los datos introducidos manualmente y de las consecuencias fiscales y legales de su patrimonio en su jurisdicción de residencia.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Propiedad Intelectual y Licencia de Uso Restringida</h2>
                        <p className="text-justify">
                            Se otorga una licencia de uso personal, revocable, no exclusiva y no transferible para el uso de la herramienta. Esta licencia no otorga derecho alguno sobre el motor de cálculo o el diseño propietario. Se prohíbe explícitamente:
                        </p>
                        <p className="mt-4 text-zinc-400 text-sm italic">
                            Cualquier intento de descompilar, realizar ingeniería inversa o extraer la lógica de negocio de los "Simuladores de Escenarios" o la "Bitácora de Tesis" será considerado una violación grave de los derechos de propiedad intelectual, facultando a EL TITULAR a iniciar acciones legales penales y civiles inmediatas.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Limitación de Responsabilidad Extrema</h2>
                        <p className="text-justify">
                            EL TITULAR, sus desarrolladores y proveedores tecnológicos no serán responsables por:
                        </p>
                        <ul className="list-disc pl-6 mt-4 space-y-2 text-zinc-400 text-sm">
                            <li>Pérdidas de capital derivadas de interpretaciones erróneas de las herramientas de simulación.</li>
                            <li>Errores en la ingesta de datos provenientes de APIs externas de terceros.</li>
                            <li>Interrupciones del servicio, caídas de servidor o pérdida de datos por causas de fuerza mayor o fallos en la infraestructura de proveedores (Supabase/Vercel).</li>
                            <li>Acceso no autorizado a la cuenta del usuario derivado de la negligencia en la custodia de credenciales.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Resolución de Disputas y Arbitraje</h2>
                        <p className="text-justify">
                            Cualquier controversia será resuelta exclusivamente bajo las leyes de la República Argentina. El usuario renuncia explícitamente a cualquier forma de acción de clase (class action) o arbitraje colectivo. Cualquier reclamo deberá ser individual y presentado ante los tribunales competentes de la Ciudad Autónoma de Buenos Aires.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
