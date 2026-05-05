import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'TÃ©rminos de Servicio',
    description: 'TÃ©rminos y condiciones de uso de PRAGMA.investments.',
}

export default function TermsPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 border-b border-zinc-800 pb-8">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">TÃ©rminos de Servicio</h1>
                    <p className="text-zinc-400 text-lg">Ãšltima actualizaciÃ³n: Febrero 2026</p>
                </div>

                <div className="space-y-10 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. AceptaciÃ³n de los TÃ©rminos</h2>
                        <p>
                            Al acceder y utilizar PRAGMA.investments, aceptÃ¡s estar sujeto a estos TÃ©rminos de Servicio y a todas las leyes aplicables. Si no estÃ¡s de acuerdo con alguno de estos tÃ©rminos, tenÃ©s prohibido utilizar o acceder a esta plataforma. Los materiales y herramientas proporcionados estÃ¡n protegidos por leyes de derechos de autor y marcas aplicables.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">2. Naturaleza del Servicio y Descargo de Responsabilidad</h2>
                        <p className="mb-3">
                            PRAGMA.investments ofrece herramientas de anÃ¡lisis narrativo y visualizaciÃ³n financiera ("Gobernanza de Capital SistÃ©mica").
                        </p>
                        <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-400 italic">
                            Importante: La informaciÃ³n proporcionada en PRAGMA.investments no constituye asesoramiento financiero, legal o fiscal. Sos el Ãºnico responsable de tus decisiones de inversiÃ³n. PRAGMA.investments no garantiza la rentabilidad de las estrategias simuladas en la plataforma.
                        </div>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">3. Licencia de Uso</h2>
                        <p className="mb-3">
                            Se otorga permiso para utilizar temporalmente las herramientas de PRAGMA.investments para la visualizaciÃ³n personal, no comercial, del estado de tu capital estructurado dentro de la app. Esta concesiÃ³n es una licencia, no una transferencia de tÃ­tulo, y bajo esta licencia no podÃ©s:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Modificar o copiar los materiales subyacentes (cÃ³digo, algoritmos, interfaz).</li>
                            <li>Utilizar los cÃ¡lculos analÃ­ticos o narrativos con fines comerciales pÃºblicos.</li>
                            <li>Intentar descompilar o aplicar ingenierÃ­a inversa a cualquier software contenido en PRAGMA.investments.</li>
                            <li>Eliminar derechos de autor o notificaciones de propiedad de los materiales del dashboard.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">4. Cuentas de Usuario</h2>
                        <p>
                            Al crear una cuenta con nosotros, debÃ©s proporcionar informaciÃ³n precisa y completa. El no hacerlo constituye un incumplimiento de los TÃ©rminos. Sos responsable de salvaguardar la contraseÃ±a que utilizÃ¡s para acceder al servicio y frente a cualquier actividad o acciÃ³n bajo tu contraseÃ±a.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">5. Limitaciones de Responsabilidad</h2>
                        <p>
                            En ningÃºn caso PRAGMA.investments o sus proveedores serÃ¡n responsables de ningÃºn daÃ±o (incluidos, entre otros, daÃ±os por pÃ©rdida de datos o ganancias debido a interrupciones del servicio u operativas de mercado) que surjan del uso o la imposibilidad de usar los materiales en la aplicaciÃ³n de PRAGMA.investments, incluso si PRAGMA.investments o un representante autorizado ha sido notificado oralmente o por escrito sobre la posibilidad de tal daÃ±o.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">6. Modificaciones de los TÃ©rminos</h2>
                        <p>
                            PRAGMA.investments puede revisar estos TÃ©rminos de Servicio para su plataforma en cualquier momento sin previo aviso. Al utilizar este sitio web, aceptÃ¡s estar sujeto a la versiÃ³n actual de estos TÃ©rminos de Servicio.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-white mb-3">7. Ley Aplicable</h2>
                        <p>
                            Cualquier reclamaciÃ³n relacionada con la plataforma web de PRAGMA.investments se regirÃ¡ por las leyes locales correspondientes al desarrollador y de la sede respectiva, independientemente de sus conflictos respecto a las disposiciones legales aplicables.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}

