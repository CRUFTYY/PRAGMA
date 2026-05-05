import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'PolÃ­tica de Cookies',
    description: 'InformaciÃ³n sobre el uso de cookies en PRAGMA.investments.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">PolÃ­tica de Cookies</h1>
                    <p className="text-zinc-400 text-lg">Ãšltima actualizaciÃ³n: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Â¿QuÃ© son las cookies?</h2>
                        <p>
                            Una cookie es un fichero que se descarga en su ordenador al acceder a determinadas pÃ¡ginas web. Las cookies permiten a una pÃ¡gina web, entre otras cosas, almacenar y recuperar informaciÃ³n sobre los hÃ¡bitos de navegaciÃ³n de un usuario o de su equipo y, dependiendo de la informaciÃ³n que contengan y de la forma en que utilice su equipo, pueden utilizarse para reconocer al usuario.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Tipos de cookies utilizadas</h2>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400">
                            <li>
                                <strong className="text-white">Cookies tÃ©cnicas:</strong> Son aquellas que permiten al usuario la navegaciÃ³n a travÃ©s de una pÃ¡gina web, plataforma o aplicaciÃ³n y la utilizaciÃ³n de las diferentes opciones o servicios que en ella existan (ej. control de trÃ¡fico, identificaciÃ³n de sesiÃ³n, acceso a partes restringidas).
                            </li>
                            <li>
                                <strong className="text-white">Cookies de personalizaciÃ³n:</strong> Permiten al usuario acceder al servicio con algunas caracterÃ­sticas de carÃ¡cter general predefinidas en funciÃ³n de una serie de criterios en el terminal del usuario (ej. idioma, tipo de navegador).
                            </li>
                            <li>
                                <strong className="text-white">Cookies de anÃ¡lisis:</strong> Son aquellas que, bien tratadas por nosotros o por terceros, nos permiten cuantificar el nÃºmero de usuarios y asÃ­ realizar la mediciÃ³n y anÃ¡lisis estadÃ­stico de la utilizaciÃ³n que hacen los usuarios del servicio ofertado.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Cookies de terceros</h2>
                        <p>
                            PRAGMA.investments utiliza servicios de terceros (como Supabase para la autenticaciÃ³n y base de datos) que pueden instalar cookies tÃ©cnicas necesarias para el funcionamiento del servicio. No utilizamos cookies publicitarias de terceros.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. CÃ³mo desactivar las cookies</h2>
                        <p>
                            Usted puede permitir, bloquear o eliminar las cookies instaladas en su equipo mediante la configuraciÃ³n de las opciones del navegador instalado en su ordenador:
                        </p>
                        <ul className="list-disc pl-6 mt-4 space-y-2 text-zinc-400 font-mono text-sm">
                            <li>Google Chrome</li>
                            <li>Mozilla Firefox</li>
                            <li>Safari</li>
                            <li>Microsoft Edge</li>
                        </ul>
                        <p className="mt-4">
                            Tenga en cuenta que si bloquea las cookies tÃ©cnicas, es posible que algunas funciones de PRAGMA.investments no estÃ©n disponibles o no funcionen correctamente.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}

