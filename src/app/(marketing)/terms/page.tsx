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
                    <p className="text-zinc-400 text-lg">Versión 2.0.0 — Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-10 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Aceptación de los Términos</h2>
                        <p>
                            La plataforma PRAGMA.investments es desarrollada, administrada y operada por CRUFTY (en adelante, "el Desarrollador"). Al acceder, registrarse o utilizar PRAGMA.investments, el usuario acepta estos Términos de Servicio. Si no está de acuerdo con alguna cláusula, debe abstenerse de utilizar la plataforma. El servicio está destinado a personas mayores de 18 años con capacidad legal para contratar.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. Sin asesoramiento financiero y limitación de responsabilidad</h2>
                        <div className="p-4 rounded-lg bg-zinc-900/80 border border-amber-900/50 text-sm text-zinc-300">
                            <p className="font-bold text-amber-500 mb-2 uppercase tracking-wide">Aviso importante</p>
                            <p className="mb-2">
                                PRAGMA.investments es una herramienta de naturaleza <strong>estrictamente analítica, cuantitativa y matemática</strong>. La plataforma <strong>NO BRINDA ASESORAMIENTO FINANCIERO</strong>, legal, patrimonial o tributario bajo ninguna circunstancia. Ninguna métrica, alerta, simulación "What-If" o cálculo emitido por la plataforma debe interpretarse como una recomendación de compra, venta o retención de activos financieros.
                            </p>
                            <p>
                                Las decisiones de inversión son responsabilidad exclusiva del usuario. Invertir implica riesgo de pérdida y el rendimiento pasado no garantiza resultados futuros. En la máxima medida permitida por la ley aplicable, el Desarrollador no responde por las pérdidas derivadas de decisiones que el usuario tome basándose en la información de la plataforma. Esta limitación no excluye la responsabilidad que la ley no permite excluir, incluidos los derechos irrenunciables de los consumidores.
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
                            PRAGMA.investments ofrece funcionalidades avanzadas bajo un esquema de suscripción (Plan Pro). Sus condiciones son:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Precio y pagos:</strong> El precio se informa en dólares estadounidenses en la página de precios; el cobro se realiza en pesos argentinos según la cotización vigente al iniciar el pago. Los pagos se procesan mediante Mercado Pago, cuyos términos también aplican. La suscripción se renueva automáticamente en cada período hasta que se cancele.</li>
                            <li><strong>Cancelación:</strong> El usuario puede cancelar la renovación automática de su suscripción en cualquier momento de manera unilateral desde el panel de configuración o Mercado Pago.</li>
                            <li><strong>Reembolsos:</strong> Como regla general no se reembolsan períodos ya abonados, sin perjuicio de las excepciones y de los derechos irrenunciables descriptos en la <a href="/refunds" className="text-blue-400 underline underline-offset-4">Política de Reembolsos y Cancelación</a>, que forma parte de estos Términos. Antes de pagar se solicita tu confirmación expresa.</li>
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
                            Estos Términos se rigen por las leyes de la República Argentina. Las controversias se someterán a los tribunales competentes de la Ciudad Autónoma de Buenos Aires, sin perjuicio de los derechos que la ley reconoce a los consumidores de acudir a los tribunales de su domicilio y de las normas imperativas de protección al consumidor de su país de residencia que resulten aplicables.</p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">7. Cambios en los Términos</h2>
                        <p>
                            Podemos actualizar estos Términos. Los cambios sustanciales se informarán con anticipación razonable por la plataforma o por correo electrónico. Si no estás de acuerdo con los cambios, podés cancelar tu suscripción antes de que entren en vigor.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
