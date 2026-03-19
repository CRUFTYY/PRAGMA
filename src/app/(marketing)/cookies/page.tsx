import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Cookies',
    description: 'Información sobre el uso de cookies en PRAGMA.investments.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Cookies</h1>
                    <p className="text-zinc-400 text-lg">Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. ¿Qué son las cookies?</h2>
                        <p>
                            Una cookie es un fichero que se descarga en su ordenador al acceder a determinadas páginas web. Las cookies permiten a una página web, entre otras cosas, almacenar y recuperar información sobre los hábitos de navegación de un usuario o de su equipo y, dependiendo de la información que contengan y de la forma en que utilice su equipo, pueden utilizarse para reconocer al usuario.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Tipos de cookies utilizadas</h2>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400">
                            <li>
                                <strong className="text-white">Cookies técnicas:</strong> Son aquellas que permiten al usuario la navegación a través de una página web, plataforma o aplicación y la utilización de las diferentes opciones o servicios que en ella existan (ej. control de tráfico, identificación de sesión, acceso a partes restringidas).
                            </li>
                            <li>
                                <strong className="text-white">Cookies de personalización:</strong> Permiten al usuario acceder al servicio con algunas características de carácter general predefinidas en función de una serie de criterios en el terminal del usuario (ej. idioma, tipo de navegador).
                            </li>
                            <li>
                                <strong className="text-white">Cookies de análisis:</strong> Son aquellas que, bien tratadas por nosotros o por terceros, nos permiten cuantificar el número de usuarios y así realizar la medición y análisis estadístico de la utilización que hacen los usuarios del servicio ofertado.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Cookies de terceros</h2>
                        <p>
                            PRAGMA.investments utiliza servicios de terceros (como Supabase para la autenticación y base de datos) que pueden instalar cookies técnicas necesarias para el funcionamiento del servicio. No utilizamos cookies publicitarias de terceros.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Cómo desactivar las cookies</h2>
                        <p>
                            Usted puede permitir, bloquear o eliminar las cookies instaladas en su equipo mediante la configuración de las opciones del navegador instalado en su ordenador:
                        </p>
                        <ul className="list-disc pl-6 mt-4 space-y-2 text-zinc-400 font-mono text-sm">
                            <li>Google Chrome</li>
                            <li>Mozilla Firefox</li>
                            <li>Safari</li>
                            <li>Microsoft Edge</li>
                        </ul>
                        <p className="mt-4">
                            Tenga en cuenta que si bloquea las cookies técnicas, es posible que algunas funciones de PRAGMA.investments no estén disponibles o no funcionen correctamente.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
