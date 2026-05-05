import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Aviso Legal',
    description: 'InformaciÃ³n legal y propiedad de PRAGMA.investments.',
}

export default function LegalNoticePage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Aviso Legal</h1>
                    <p className="text-zinc-400 text-lg">TÃ©rminos y condiciones de uso</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Identidad del Titular</h2>
                        <p className="mb-4">
                            En cumplimiento de los estÃ¡ndares de transparencia y seguridad, se facilitan los siguientes datos identificativos del titular del sitio web:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li><strong>Titular:</strong> PRAGMA.investments Project (Representado por ElÃ­as Mateo)</li>
                            <li><strong>Correo electrÃ³nico:</strong> help.pragma@gmail.com</li>
                            <li><strong>Sitio Web:</strong> pragma.investments</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Propiedad Intelectual e Industrial</h2>
                        <p>
                            PRAGMA.investments es el titular de todos los derechos de propiedad intelectual e industrial de su pÃ¡gina web, asÃ­ como de los elementos contenidos en la misma (a tÃ­tulo enunciativo: imÃ¡genes, sonido, audio, vÃ­deo, software o textos; marcas o logotipos, combinaciones de colores, estructura y diseÃ±o, selecciÃ³n de materiales usados, programas de ordenador necesarios para su funcionamiento, acceso y uso, etc.).
                        </p>
                        <p className="mt-4">
                            Queda expresamente prohibida la reproducciÃ³n, distribuciÃ³n y comunicaciÃ³n pÃºblica, incluida su modalidad de puesta a disposiciÃ³n, de la totalidad o parte de los contenidos de esta pÃ¡gina web, con fines comerciales, en cualquier soporte y por cualquier medio tÃ©cnico, sin la autorizaciÃ³n de PRAGMA.investments.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. ExclusiÃ³n de Responsabilidad</h2>
                        <p>
                            PRAGMA.investments no se hace responsable, en ningÃºn caso, de los daÃ±os y perjuicios de cualquier naturaleza que pudieran ocasionar, a tÃ­tulo enunciativo: errores u omisiones en los contenidos, falta de disponibilidad del portal o la transmisiÃ³n de virus o programas maliciosos o lesivos en los contenidos, a pesar de haber adoptado todas las medidas tecnolÃ³gicas necesarias para evitarlo.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Modificaciones</h2>
                        <p>
                            PRAGMA.investments se reserva el derecho de efectuar sin previo aviso las modificaciones que considere oportunas en su portal, pudiendo cambiar, suprimir o aÃ±adir tanto los contenidos y servicios que se presten a travÃ©s de la misma como la forma en la que Ã©stos aparezcan presentados o localizados en su portal.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Enlaces</h2>
                        <p>
                            En el caso de que en pragma.investments se dispusiesen enlaces o hipervÃ­nculos hacÃ­a otros sitios de Internet, PRAGMA.investments no ejercerÃ¡ ningÃºn tipo de control sobre dichos sitios y contenidos. En ningÃºn caso PRAGMA.investments asumirÃ¡ responsabilidad alguna por los contenidos de algÃºn enlace perteneciente a un sitio web ajeno.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}

