import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Términos de Servicio',
    description: 'Términos y condiciones de uso de PRAGMA.investments.',
}

export default function TermsPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 border-b border-zinc-800 pb-8">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Términos y Condiciones de Servicio</h1>
                    <p className="text-zinc-400 text-lg">Versión 1.0.0 — Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-10 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Aceptación Condicionada</h2>
                        <p>
                            La plataforma PRAGMA.investments es desarrollada, administrada y operada por CRUFTY (en adelante, "el Desarrollador"). Al acceder, registrarse o utilizar PRAGMA.investments, el usuario acepta de manera plena, incondicional y expresa la totalidad de estos Términos de Servicio. Si no está de acuerdo con alguna de las cláusulas aquí estipuladas, debe abstenerse de utilizar la plataforma y abandonar el sitio de inmediato.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. Exención Absoluta de Responsabilidad Financiera (Hold Harmless)</h2>
                        <div className="p-4 rounded-lg bg-zinc-900/80 border border-amber-900/50 text-sm text-zinc-300">
                            <p className="font-bold text-amber-500 mb-2 uppercase tracking-wide">Aviso Legal Financiero Crítico</p>
                            <p className="mb-2">
                                PRAGMA.investments es una herramienta de naturaleza <strong>estrictamente analítica, cuantitativa y matemática</strong>. La plataforma <strong>NO BRINDA ASESORAMIENTO FINANCIERO</strong>, legal, patrimonial o tributario bajo ninguna circunstancia. Ninguna métrica, alerta, simulación "What-If" o cálculo emitido por la plataforma debe interpretarse como una recomendación de compra, venta o retención de activos financieros.
                            </p>
                            <p>
                                El usuario asume de manera total, exclusiva e indelegable el riesgo de sus decisiones de inversión. El Desarrollador queda eximido de cualquier responsabilidad penal, civil o administrativa ante pérdidas de capital, daños emergentes o lucro cesante que el usuario pudiera sufrir derivado del uso, interpretación o fallos en las métricas presentadas en la plataforma.
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">3. Licencia de Uso Restringida</h2>
                        <p className="mb-3">
                            Se otorga al usuario una licencia personal, no exclusiva, intransferible y revocable en cualquier momento para el uso de la interfaz de software proporcionada. El usuario tiene estrictamente prohibido:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Modificar, descompilar, aplicar ingeniería inversa o extraer el código fuente, algoritmos matemáticos o arquitecturas de la plataforma.</li>
                            <li>Utilizar los motores de cálculo analítico de PRAGMA.investments para la creación de un servicio competidor comercial o APIs públicas.</li>
                            <li>Atentar contra la seguridad informática del sitio, intentar inyecciones SQL o saturación de peticiones (DDoS) a los endpoints de mercado.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">4. Condiciones de Suscripción (Plan PRAGMA PRO)</h2>
                        <p className="mb-3">
                            PRAGMA.investments ofrece funcionalidades avanzadas bajo un esquema de suscripción (Plan Pro). Las condiciones comerciales son innegociables:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Pagos y Pasarela:</strong> Todos los pagos son procesados externamente de forma segura mediante Mercado Pago. El usuario está sujeto a los Términos y Condiciones propios de dicha entidad.</li>
                            <li><strong>Cancelación:</strong> El usuario puede cancelar la renovación automática de su suscripción en cualquier momento de manera unilateral desde el panel de configuración o Mercado Pago.</li>
                            <li><strong>Política de No Reembolso:</strong> Dada la naturaleza digital e intangible de los servicios analíticos y el acceso a información en tiempo real, <strong>no se emitirán reembolsos parciales ni totales</strong> por periodos ya abonados o consumidos, independientemente del uso efectivo que el usuario le haya dado a las herramientas.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">5. Disponibilidad y Exactitud de Datos</h2>
                        <p>
                            La plataforma integra APIs de terceros (como Yahoo Finance, Dolarapi y argentinadatos). PRAGMA.investments no garantiza la latencia exacta, disponibilidad ininterrumpida (uptime), ni la exactitud al milisegundo de las cotizaciones bursátiles o tipos de cambio mostrados. El servicio se provee "tal cual" (as is) y "según disponibilidad" (as available).
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">6. Jurisdicción y Ley Aplicable</h2>
                        <p>
                            Estos Términos de Servicio, así como cualquier controversia, demanda o reclamo que surja en relación con el uso de la plataforma PRAGMA.investments, se regirán e interpretarán exclusivamente de acuerdo con las leyes de la <strong>República Argentina</strong>. Ambas partes acuerdan someterse de manera irrenunciable a la jurisdicción exclusiva de los <strong>Tribunales Ordinarios de la Ciudad Autónoma de Buenos Aires, República Argentina</strong>, renunciando a cualquier otro fuero o jurisdicción que pudiera corresponderles por razón de sus domicilios presentes o futuros.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
