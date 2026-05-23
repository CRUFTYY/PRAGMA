import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Aviso Legal',
    description: 'Información legal y propiedad de PRAGMA.investments.',
}

export default function LegalNoticePage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Aviso Legal</h1>
                    <p className="text-zinc-400 text-lg">Versión 1.0.0 — Transparencia e Identidad</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Identidad del Titular</h2>
                        <p className="mb-4">
                            En cumplimiento del deber de transparencia e información, se exponen a continuación los datos identificativos del desarrollador y administrador legal de este sitio web:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Titularidad y Operación:</strong> CRUFTY (Desarrollador Independiente)</li>
                            <li><strong>Denominación de la Plataforma:</strong> PRAGMA.investments</li>
                            <li><strong>Correo electrónico de contacto:</strong> help.pragma@gmail.com</li>
                            <li><strong>Sitio Web:</strong> pragma.investments</li>
                            <li><strong>Jurisdicción Legal:</strong> República Argentina</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Propiedad Intelectual e Industrial Reservada</h2>
                        <p>
                            CRUFTY es el legítimo titular o licenciatario de todos los derechos de propiedad intelectual, industrial y de diseño relativos al código fuente, algoritmos matemáticos subyacentes, estructuras de bases de datos, marcas, logotipos, diseño de interfaces de usuario (UI), arquitectura de experiencia de usuario (UX) y todos los elementos que conforman la aplicación PRAGMA.investments.
                        </p>
                        <p className="mt-4">
                            Queda terminante y expresamente prohibida la copia, reproducción, distribución, explotación comercial, ingeniería inversa o comunicación pública de la totalidad o parte de los contenidos y la arquitectura técnica de este software, bajo cualquier modalidad o soporte tecnológico, sin la expresa y escrita autorización de su titular. Cualquier infracción será procesada conforme a las leyes de propiedad intelectual vigentes en la República Argentina e internacionalmente.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Limitación de Responsabilidad Tecnológica</h2>
                        <p>
                            El Desarrollador adopta medidas de vanguardia (arquitecturas serverless y bases de datos seguras) para el mantenimiento y protección de la plataforma. Sin embargo, no se hace responsable jurídicamente por daños y perjuicios derivados de:
                        </p>
                        <ul className="list-disc pl-6 mt-4 space-y-2 text-zinc-400">
                            <li>Caídas de los servidores de alojamiento web (Vercel) o bases de datos (Supabase).</li>
                            <li>Latencias, fallos en la provisión de datos, o discrepancias ocasionadas por las APIs externas de cotizaciones bursátiles y cambiarias.</li>
                            <li>Ataques cibernéticos o inyecciones de código malicioso perpetradas por terceros ajenos a la organización.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Modificaciones y Actualizaciones Unilaterales</h2>
                        <p>
                            El Desarrollador se reserva el derecho absoluto e inapelable de suspender temporal o definitivamente el servicio, o de efectuar sin previo aviso las modificaciones que considere pertinentes en el portal, incluyendo cambios estructurales, eliminación de funcionalidades, actualizaciones de seguridad, o adición de nuevos servicios.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Política de Enlaces de Terceros (Outbound Links)</h2>
                        <p>
                            El sitio web puede contener enlaces o hipervínculos a pasarelas de pago, brokers externos u otros recursos en internet. El Desarrollador no ejerce ningún control sobre el contenido o las políticas de privacidad de estos sitios web de terceros y rechaza explícitamente cualquier responsabilidad relacionada con el uso que el usuario haga de dichos portales externos.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
