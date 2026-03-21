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

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Identidad del Titular</h2>
                        <p className="mb-4">
                            En cumplimiento de los estándares de transparencia y seguridad, se facilitan los siguientes datos identificativos del titular del sitio web:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Titular:</strong> PRAGMA.investments Project (Representado por Elías Mateo)</li>
                            <li><strong>Correo electrónico:</strong> help.pragma@gmail.com</li>
                            <li><strong>Sitio Web:</strong> pragma.investments</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Propiedad Intelectual e Industrial</h2>
                        <p>
                            PRAGMA.investments es el titular de todos los derechos de propiedad intelectual e industrial de su página web, así como de los elementos contenidos en la misma (a título enunciativo: imágenes, sonido, audio, vídeo, software o textos; marcas o logotipos, combinaciones de colores, estructura y diseño, selección de materiales usados, programas de ordenador necesarios para su funcionamiento, acceso y uso, etc.).
                        </p>
                        <p className="mt-4">
                            Queda expresamente prohibida la reproducción, distribución y comunicación pública, incluida su modalidad de puesta a disposición, de la totalidad o parte de los contenidos de esta página web, con fines comerciales, en cualquier soporte y por cualquier medio técnico, sin la autorización de PRAGMA.investments.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Exclusión de Responsabilidad</h2>
                        <p>
                            PRAGMA.investments no se hace responsable, en ningún caso, de los daños y perjuicios de cualquier naturaleza que pudieran ocasionar, a título enunciativo: errores u omisiones en los contenidos, falta de disponibilidad del portal o la transmisión de virus o programas maliciosos o lesivos en los contenidos, a pesar de haber adoptado todas las medidas tecnológicas necesarias para evitarlo.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Modificaciones</h2>
                        <p>
                            PRAGMA.investments se reserva el derecho de efectuar sin previo aviso las modificaciones que considere oportunas en su portal, pudiendo cambiar, suprimir o añadir tanto los contenidos y servicios que se presten a través de la misma como la forma en la que éstos aparezcan presentados o localizados en su portal.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Enlaces</h2>
                        <p>
                            En el caso de que en pragma.investments se dispusiesen enlaces o hipervínculos hacía otros sitios de Internet, PRAGMA.investments no ejercerá ningún tipo de control sobre dichos sitios y contenidos. En ningún caso PRAGMA.investments asumirá responsabilidad alguna por los contenidos de algún enlace perteneciente a un sitio web ajeno.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
