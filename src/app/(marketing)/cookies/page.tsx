import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Política de Cookies',
    description: 'Información legal sobre el uso de cookies en PRAGMA.investments.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 border-b border-zinc-800 pb-8">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Cookies</h1>
                    <p className="text-zinc-400 text-lg">Versión 1.0.0 — Transparencia en el almacenamiento de datos locales</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Declaración de Uso de Cookies</h2>
                        <p>
                            En PRAGMA.investments utilizamos identificadores locales y cookies para garantizar el funcionamiento técnico indispensable de la plataforma, gestionar las sesiones de los usuarios de forma segura y almacenar preferencias estéticas (como el modo de privacidad visual). No utilizamos cookies invasivas ni rastreadores publicitarios.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Categorización del Inventario de Cookies</h2>
                        <p className="mb-4">
                            Nuestra plataforma se apoya en tecnologías web modernas y solo implementa el almacenamiento local estrictamente necesario:
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400">
                            <li>
                                <strong className="text-white">Cookies de Autenticación y Seguridad (Estrictamente Necesarias):</strong> Proveídas por la infraestructura de <em>Supabase</em>. Son indispensables para verificar su identidad (tokens JWT), mantener su sesión iniciada y proteger las consultas de red mediante políticas RLS (Row-Level Security). Sin estas cookies, el acceso al dashboard es tecnológicamente imposible.
                            </li>
                            <li>
                                <strong className="text-white">Almacenamiento Local (LocalStorage / SessionStorage):</strong> Utilizado por nuestra arquitectura en React para guardar estados temporales de la interfaz de usuario, como la preferencia del "Privacy Mode" (ofuscación de montos monetarios) o estados de formularios, evitando cargas redundantes y mejorando la fluidez del uso.
                            </li>
                            <li>
                                <strong className="text-white">Cookies de Analítica (De Primera Parte):</strong> Cookies temporales anónimas que nos permiten medir métricas de carga del servidor y estabilidad de la página, sin identificar individualmente a ningún usuario humano.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Ausencia de Trackers Publicitarios de Terceros</h2>
                        <p className="p-4 rounded-lg bg-zinc-900/50 border border-zinc-800 text-sm">
                            Garantizamos a nuestros usuarios que PRAGMA.investments <strong>no emplea</strong> cookies publicitarias (marketing cookies), píxeles de retargeting ni comparte su historial de navegación dentro de la plataforma con redes publicitarias de terceros.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Gestión y Revocación del Consentimiento</h2>
                        <p>
                            Al tratarse en su gran mayoría de cookies técnicas esenciales para el servicio solicitado, su instalación no requiere un consentimiento previo expreso bajo los estándares normativos aplicables, ya que forman parte de la ejecución del servicio web. 
                        </p>
                        <p className="mt-4">
                            No obstante, usted tiene plena libertad para configurar su navegador de manera restrictiva bloqueando todas las cookies. Tenga presente que, si bloquea las cookies técnicas (tokens de Supabase), <strong>se le denegará automáticamente el acceso a su cuenta</strong> y las funciones financieras de la aplicación fallarán de forma segura.
                        </p>
                        <p className="mt-4 text-sm text-zinc-500">
                            Para gestionar las cookies, puede consultar los paneles de seguridad de navegadores como Google Chrome, Mozilla Firefox, Apple Safari o Microsoft Edge.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
