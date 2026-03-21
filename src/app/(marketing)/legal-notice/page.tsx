import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Aviso Legal',
    description: 'Información legal y propiedad de PRAGMA.investments.',
}

export default function LegalNoticePage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-blue-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Aviso Legal</h1>
                    <p className="text-zinc-400 text-lg">Términos y condiciones de uso</p>
                </div>

                <div className="space-y-10 text-zinc-300 leading-relaxed font-light text-justify">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Titularidad y Objeto</h2>
                        <p className="mb-4">
                            En estricto cumplimiento del deber de información y transparencia, se establece que el presente ecosistema digital, incluyendo el dominio <span className="text-white font-medium">pragma.investments</span> y todas sus sub-extensiones, directorios y endpoints asociados, es propiedad exclusiva y está gestionado por <span className="text-white font-medium">PRAGMA.investments Project</span> (en adelante, "EL TITULAR"), representado legalmente por Elías Mateo, con domicilio operativo y centro de comando en la Ciudad Autónoma de Buenos Aires, República Argentina.
                        </p>
                        <p>
                            Este Aviso Legal regula el acceso, navegación y utilización de la plataforma, la cual constituye un sistema de gobernanza de capital y análisis narrativo financiero. La mera navegación por el sitio web o el registro como usuario implica la aceptación plena, soberana y sin reservas de todas y cada una de las disposiciones incluidas en este Aviso, así como en los Términos de Servicio y la Política de Privacidad vinculados.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Propiedad Intelectual e Industrial: Blindaje de Activos</h2>
                        <p>
                            EL TITULAR es el propietario único o licenciatario legítimo de todos los derechos de propiedad intelectual e industrial sobre el software, código fuente, algoritmos de cálculo, arquitectura de base de datos, diseño de interfaz (UI/UX), textos, imágenes, logotipos y cualquier otro activo digital que componga la plataforma. 
                        </p>
                        <p className="mt-4">
                            Queda terminantemente prohibida cualquier forma de reproducción, distribución, comunicación pública, transformación o ingeniería inversa (reverse engineering) de la plataforma, ya sea total o parcial, sin la autorización previa, expresa y por escrito de EL TITULAR. Cualquier intento de extracción de datos no autorizado o uso de bots, scrapers o crawlers será perseguido bajo las leyes de delitos informáticos nacionales e internacionales.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Limitación de Responsabilidad y Exclusión de Garantías</h2>
                        <p className="mb-4">
                            PRAGMA.investments es una herramienta de visualización y simulación de datos. EL TITULAR no garantiza la exactitud, integridad ni actualización de las cotizaciones de mercado obtenidas vía APIs de terceros (CoinGecko, Binance, DolarSi, Yahoo Finance, etc.). 
                        </p>
                        <div className="p-5 border-l-2 border-red-500 bg-red-500/5 text-sm italic text-zinc-400">
                            <strong>Cláusula de Indemnidad:</strong> EL TITULAR no será responsable bajo ninguna circunstancia por pérdidas financieras, lucro cesante o daños consecuentes derivados de decisiones de inversión tomadas por el usuario basadas en la información mostrada por la plataforma. El usuario asume de forma unilateral e irrevocable todo riesgo asociado a la volatilidad del mercado financiero.
                        </div>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Hipervínculos y Flujo de Datos a Terceros</h2>
                        <p>
                            La plataforma puede integrar endpoints de terceros para procesamiento de pagos (MercadoPago) o analítica (Vercel). EL TITULAR no asume responsabilidad alguna sobre las políticas de seguridad o contenidos de estos terceros, quedando el usuario sujeto a los términos legales de dichos prestadores de servicio de forma simultánea.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Jurisdicción y Ley Aplicable</h2>
                        <p>
                            Para la resolución de cualquier controversia, litigio o reclamo derivado del uso de PRAGMA.investments, las partes se someten irrevocablemente a la legislación vigente en la República Argentina, con renuncia expresa a cualquier otro fuero que pudiera corresponderles, quedando bajo la competencia exclusiva de los Tribunales Ordinarios en lo Civil y Comercial de la Ciudad Autónoma de Buenos Aires.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
