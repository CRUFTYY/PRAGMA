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
                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Responsable del Tratamiento</h2>
                        <p className="mb-4">
                            El responsable del tratamiento de sus datos personales es PRAGMA Project. Puede ponerse en contacto con nosotros a través del correo electrónico <span className="text-white font-medium">help.pragma@gmail.com</span> para cualquier consulta relacionada con su privacidad.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Finalidad y Base Legal</h2>
                        <p className="mb-4">
                            En cumplimiento del Reglamento General de Protección de Datos (RGPD), le informamos que tratamos sus datos con las siguientes finalidades:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Ejecución de un contrato:</strong> Para gestionar su cuenta de usuario y proporcionarle acceso a las herramientas de PRAGMA.</li>
                            <li><strong>Consentimiento:</strong> Para responder a sus consultas enviadas a través de nuestro formulario de contacto.</li>
                            <li><strong>Interés legítimo:</strong> Para mejorar la seguridad de nuestra plataforma y realizar análisis estadísticos anónimos.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Tipos de Datos Recopilados</h2>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Identificativos:</strong> Nombre y correo electrónico (vía proveedores de OAuth como Google).</li>
                            <li><strong>Financieros:</strong> Cartera de activos y transacciones que usted introduce voluntariamente. PRAGMA nunca tiene acceso a sus cuentas bancarias reales.</li>
                            <li><strong>Técnicos:</strong> Dirección IP, tipo de dispositivo y métricas de uso necesarias para la estabilidad del sistema.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Plazo de Conservación</h2>
                        <p>
                            Conservaremos sus datos personales mientras se mantenga la relación comercial y usted no solicite su supresión. En caso de cierre de cuenta, los datos serán eliminados o anonimizados de forma segura, salvo obligación legal de conservación.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Destinatarios de sus Datos</h2>
                        <p>
                            PRAGMA no vende sus datos a terceros. Compartimos información únicamente con proveedores esenciales:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 mt-4 text-zinc-400">
                            <li><strong>Supabase:</strong> Para el almacenamiento de datos y autenticación (infraestructura segura con RLS).</li>
                            <li><strong>Vercel:</strong> Para el alojamiento y despliegue de la aplicación.</li>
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
                            <li>Solicitar la supresión de sus datos (derecho al olvido).</li>
                            <li>Limitar el tratamiento de sus datos.</li>
                            <li>Portabilidad de sus datos.</li>
                            <li>Oponerse al tratamiento.</li>
                        </ul>
                        <p className="mt-4">
                            Para ejercer cualquiera de estos derechos, envíe un correo a <span className="text-white italic">help.pragma@gmail.com</span> adjuntando una copia de su DNI o documento equivalente para verificar su identidad.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">7. Autoridad de Control</h2>
                        <p>
                            Si considera que el tratamiento de sus datos infringe la normativa, tiene derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (AEPD) en <a href="https://www.aepd.es" className="text-blue-400 hover:underline">aepd.es</a>.
                        </p>
                    </section>
                </div>
                </div>
            </div>
        </div>
    )
}
