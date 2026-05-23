import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Política de Privacidad',
    description: 'Política de privacidad y manejo de datos de PRAGMA.investments.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Privacidad</h1>
                    <p className="text-zinc-400 text-lg">Versión 1.0.0 — Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Responsable del Tratamiento y Marco Normativo</h2>
                        <p className="mb-4">
                            El responsable del tratamiento de los datos personales recopilados a través de la plataforma PRAGMA.investments es CRUFTY (en adelante, "el Desarrollador" o "PRAGMA.investments"), operando como desarrollador independiente.
                        </p>
                        <p className="mb-4">
                            El tratamiento de los datos personales se realiza en estricto cumplimiento de la <strong>Ley de Protección de los Datos Personales N° 25.326</strong> de la República Argentina, su Decreto Reglamentario N° 1558/2001, y las disposiciones emitidas por la Agencia de Acceso a la Información Pública (AAIP).
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Finalidad y Base Legal del Tratamiento</h2>
                        <p className="mb-4">
                            Los datos recopilados son tratados exclusivamente con las siguientes finalidades, siendo la base legal el consentimiento expreso del usuario y la ejecución de la relación contractual:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Provisión del Servicio:</strong> Creación de cuenta, autenticación y acceso a las herramientas analíticas de la plataforma.</li>
                            <li><strong>Comunicaciones:</strong> Envío de notificaciones transaccionales, alertas de precios programadas por el usuario y respuestas a consultas técnicas.</li>
                            <li><strong>Seguridad y Análisis:</strong> Monitoreo técnico para garantizar la estabilidad del servicio y prevenir fraudes (interés legítimo).</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Tipos de Datos Recopilados y Procesamiento Financiero</h2>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Datos Identificativos:</strong> Nombre y correo electrónico proporcionados durante el registro (vía OAuth o correo electrónico).</li>
                            <li><strong>Datos de Uso y Portafolio:</strong> Información analítica sobre la cartera de activos que el usuario carga manualmente. PRAGMA.investments <strong>nunca se sincroniza directamente con cuentas bancarias ni entidades financieras</strong> del usuario.</li>
                            <li><strong>Delegación Estricta de Datos Financieros:</strong> La plataforma integra a Mercado Pago para el procesamiento de suscripciones (Plan Pro). PRAGMA.investments <strong>no almacena, no visualiza, ni procesa</strong> números de tarjetas de crédito/débito ni credenciales bancarias. Todo el procesamiento transaccional es delegado a Mercado Pago, rigiéndose exclusivamente por sus políticas de privacidad y estándares de seguridad PCI-DSS.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Destinatarios y Transferencia Internacional de Datos</h2>
                        <p>
                            PRAGMA.investments no comercializa, cede ni transfiere datos personales a terceros con fines publicitarios. Los datos pueden ser procesados mediante infraestructuras de terceros esenciales para el funcionamiento de la aplicación, lo que puede implicar una transferencia internacional de datos a jurisdicciones con niveles de protección adecuados:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4 text-zinc-400">
                            <li><strong>Supabase:</strong> Plataforma de base de datos y autenticación (Back-end as a Service).</li>
                            <li><strong>Vercel:</strong> Infraestructura de alojamiento web.</li>
                            <li><strong>APIs Analíticas (Yahoo Finance, Dolarapi, Finnhub):</strong> Las consultas a estas herramientas se realizan exclusivamente desde nuestros servidores, sin enviar Información de Identificación Personal (PII) del usuario.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Plazo de Conservación y Medidas de Seguridad</h2>
                        <p>
                            Los datos personales se conservarán mientras la cuenta del usuario permanezca activa. Una vez solicitada la eliminación de la cuenta, los datos serán suprimidos permanentemente o anonimizados de forma irreversible, salvo aquellos que deban conservarse por obligaciones legales exigibles en la República Argentina. PRAGMA.investments aplica medidas técnicas (ej. Row-Level Security en bases de datos) para garantizar la integridad y confidencialidad de la información.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">6. Derechos del Titular de los Datos</h2>
                        <p className="mb-4">
                            En virtud de la Ley N° 25.326, usted tiene derecho a:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Solicitar el acceso a sus datos personales (en intervalos no inferiores a seis meses, salvo interés legítimo acreditado).</li>
                            <li>Solicitar la rectificación o actualización de datos inexactos o incompletos.</li>
                            <li>Solicitar la supresión de sus datos personales.</li>
                        </ul>
                        <p className="mt-4">
                            Para el ejercicio de estos derechos, el titular deberá enviar una solicitud explícita mediante correo electrónico a <span className="text-white font-medium">help.pragma@gmail.com</span>. Se informa a los usuarios que la <strong>Agencia de Acceso a la Información Pública (AAIP)</strong>, en su carácter de órgano de control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos relativos al incumplimiento de las normas sobre protección de datos personales.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
