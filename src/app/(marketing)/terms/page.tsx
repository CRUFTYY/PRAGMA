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
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Aceptación de los Términos</h2>
                        <p>
                            Al acceder y utilizar PRAGMA.investments, aceptás estar sujeto a estos Términos de Servicio y a todas las leyes aplicables. Si no estás de acuerdo con alguno de estos términos, tenés prohibido utilizar o acceder a esta plataforma. Los materiales y herramientas proporcionados están protegidos por leyes de derechos de autor y marcas aplicables.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. Naturaleza del Servicio y Descargo de Responsabilidad</h2>
                        <p className="mb-3">
                            PRAGMA.investments ofrece herramientas de análisis narrativo y visualización financiera ("Gobernanza de Capital Sistémica").
                        </p>
                        <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-400 italic">
                            Importante: La información proporcionada en PRAGMA.investments no constituye asesoramiento financiero, legal o fiscal. Sos el único responsable de tus decisiones de inversión. PRAGMA.investments no garantiza la rentabilidad de las estrategias simuladas en la plataforma.
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">3. Licencia de Uso</h2>
                        <p className="mb-3">
                            Se otorga permiso para utilizar temporalmente las herramientas de PRAGMA.investments para la visualización personal, no comercial, del estado de tu capital estructurado dentro de la app. Esta concesión es una licencia, no una transferencia de título, y bajo esta licencia no podés:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Modificar o copiar los materiales subyacentes (código, algoritmos, interfaz).</li>
                            <li>Utilizar los cálculos analíticos o narrativos con fines comerciales públicos.</li>
                            <li>Intentar descompilar o aplicar ingeniería inversa a cualquier software contenido en PRAGMA.investments.</li>
                            <li>Eliminar derechos de autor o notificaciones de propiedad de los materiales del dashboard.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">4. Cuentas de Usuario</h2>
                        <p>
                            Al crear una cuenta con nosotros, debés proporcionar información precisa y completa. El no hacerlo constituye un incumplimiento de los Términos. Sos responsable de salvaguardar la contraseña que utilizás para acceder al servicio y frente a cualquier actividad o acción bajo tu contraseña.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">5. Limitaciones de Responsabilidad</h2>
                        <p>
                            En ningún caso PRAGMA.investments o sus proveedores serán responsables de ningún daño (incluidos, entre otros, daños por pérdida de datos o ganancias debido a interrupciones del servicio u operativas de mercado) que surjan del uso o la imposibilidad de usar los materiales en la aplicación de PRAGMA.investments, incluso si PRAGMA.investments o un representante autorizado ha sido notificado oralmente o por escrito sobre la posibilidad de tal daño.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">6. Modificaciones de los Términos</h2>
                        <p>
                            PRAGMA.investments puede revisar estos Términos de Servicio para su plataforma en cualquier momento sin previo aviso. Al utilizar este sitio web, aceptás estar sujeto a la versión actual de estos Términos de Servicio.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">7. Ley Aplicable</h2>
                        <p>
                            Cualquier reclamación relacionada con la plataforma web de PRAGMA.investments se regirá por las leyes locales correspondientes al desarrollador y de la sede respectiva, independientemente de sus conflictos respecto a las disposiciones legales aplicables.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
