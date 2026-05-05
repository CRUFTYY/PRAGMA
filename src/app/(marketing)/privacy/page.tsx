import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'PolÃ­tica de Privacidad',
    description: 'PolÃ­tica de privacidad y manejo de datos de PRAGMA.investments.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">PolÃ­tica de Privacidad</h1>
                    <p className="text-zinc-400 text-lg">Ãšltima actualizaciÃ³n: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">1. Responsable del Tratamiento</h2>
                            <p className="mb-4">
                                El responsable del tratamiento de sus datos personales es PRAGMA.investments Project. Puede ponerse en contacto con nosotros a travÃ©s del correo electrÃ³nico <span className="text-white font-medium">help.pragma@gmail.com</span> para cualquier consulta relacionada con su privacidad.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">2. Finalidad y Base Legal</h2>
                            <p className="mb-4">
                                En cumplimiento del Reglamento General de ProtecciÃ³n de Datos (RGPD), le informamos que tratamos sus datos con las siguientes finalidades:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                                <li><strong>EjecuciÃ³n de un contrato:</strong> Para gestionar su cuenta de usuario y proporcionarle acceso a las herramientas de PRAGMA.investments.</li>
                                <li><strong>Consentimiento:</strong> Para responder a sus consultas enviadas a travÃ©s de nuestro formulario de contacto.</li>
                                <li><strong>InterÃ©s legÃ­timo:</strong> Para mejorar la seguridad de nuestra plataforma y realizar anÃ¡lisis estadÃ­sticos anÃ³nimos.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">3. Tipos de Datos Recopilados</h2>
                            <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                                <li><strong>Identificativos:</strong> Nombre y correo electrÃ³nico (vÃ­a proveedores de OAuth como Google).</li>
                                <li><strong>Financieros:</strong> Cartera de activos y transacciones que usted introduce voluntariamente. PRAGMA.investments nunca tiene acceso a sus cuentas bancarias reales.</li>
                                <li><strong>TÃ©cnicos:</strong> DirecciÃ³n IP, tipo de dispositivo y mÃ©tricas de uso necesarias para la estabilidad del sistema.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">4. Plazo de ConservaciÃ³n</h2>
                            <p>
                                Conservaremos sus datos personales mientras se mantenga la relaciÃ³n comercial y usted no solicite su supresiÃ³n. En caso de cierre de cuenta, los datos serÃ¡n eliminados o anonimizados de forma segura, salvo obligaciÃ³n legal de conservaciÃ³n.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">5. Destinatarios de sus Datos</h2>
                            <p>
                                PRAGMA.investments no vende sus datos a terceros. Compartimos informaciÃ³n Ãºnicamente con proveedores esenciales:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 mt-4 text-zinc-400">
                                <li><strong>Supabase:</strong> Para el almacenamiento de datos y autenticaciÃ³n (infraestructura segura con RLS).</li>
                                <li><strong>Vercel:</strong> Para el alojamiento y despliegue de la aplicaciÃ³n.</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-2xl font-semibold text-white mb-4">6. Sus Derechos (ARCO+)</h2>
                            <p className="mb-4">
                                Usted tiene derecho a:
                            </p>
                            <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                                <li>Acceder a sus datos personales.</li>
                                <li>Rectificar datos inexactos.</li>
                                <li>Solicitar la supresiÃ³n de sus datos (derecho al olvido).</li>
                                <li>Limitar el tratamiento de sus datos.</li>
                                <li>Portabilidad de sus datos.</li>
                                <li>Oponerse al tratamiento.</li>
                            </ul>
                            <p className="mt-4">
                                Para ejercer cualquiera de estos derechos, envÃ­e un correo a <span className="text-white italic">help.pragma@gmail.com</span> describiendo su solicitud. Para proteger su privacidad, podrÃ­amos requerir una verificaciÃ³n de identidad adicional antes de procesar la solicitud.
                            </p>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}

