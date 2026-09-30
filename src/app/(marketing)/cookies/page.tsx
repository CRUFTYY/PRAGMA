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
                    <p className="text-zinc-400 text-lg">Versión 2.0.0 — Última actualización: septiembre 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Qué usamos y por qué</h2>
                        <p>
                            PRAGMA.investments usa cookies y almacenamiento local del navegador (localStorage) para que el sitio funcione, mantener tu sesión y recordar preferencias de la interfaz. Con tu consentimiento previo, también usamos herramientas de analítica de terceros para medir el uso del sitio. Sin ese consentimiento, no se carga ninguna herramienta de analítica.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Inventario</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left border border-zinc-800">
                                <caption className="sr-only">Cookies y almacenamiento local utilizados</caption>
                                <thead className="bg-zinc-900 text-zinc-200">
                                    <tr>
                                        <th scope="col" className="p-3">Nombre</th>
                                        <th scope="col" className="p-3">Categoría</th>
                                        <th scope="col" className="p-3">Finalidad</th>
                                        <th scope="col" className="p-3">Proveedor</th>
                                        <th scope="col" className="p-3">Duración</th>
                                    </tr>
                                </thead>
                                <tbody className="text-zinc-400 [&_td]:p-3 [&_td]:border-t [&_td]:border-zinc-800 align-top">
                                    <tr><td>sb-* (Supabase)</td><td>Necesaria</td><td>Autenticación y mantenimiento de la sesión</td><td>Propia / Supabase</td><td>Sesión o hasta cerrar sesión (duración exacta según configuración de Supabase; verificar)</td></tr>
                                    <tr><td>pragma_portfolio_id, pragma_asset_class, pragma_hidden_classes</td><td>Necesaria (preferencia solicitada)</td><td>Recordar el portafolio y los filtros que elegís</td><td>Propia</td><td>Según se configura en la aplicación</td></tr>
                                    <tr><td>pragma_ref</td><td>Necesaria (solo si llegás con un enlace o código de invitación)</td><td>Aplicar el código de invitación o descuento al registrarte</td><td>Propia</td><td>24 horas</td></tr>
                                    <tr><td>pragma_cookie_consent (localStorage)</td><td>Necesaria</td><td>Guardar tu elección sobre cookies</td><td>Propia</td><td>12 meses</td></tr>
                                    <tr><td>pragma_tour_seen, diagnostic_tour_seen, pragma_force_tour_restart, pragma_notif_last_viewed, pragma_refresh_interval, pragma:lastPortfolioId (localStorage)</td><td>Necesaria (preferencia de interfaz)</td><td>Recordar estado de guías, notificaciones y frecuencia de actualización</td><td>Propia</td><td>Hasta que borres los datos del navegador</td></tr>
                                    <tr><td>_ga, _gid y similares</td><td>Analítica (requiere consentimiento)</td><td>Medir tráfico y uso del sitio mediante Google Tag Manager; el contenedor puede cargar otras etiquetas configuradas por el titular</td><td>Google LLC</td><td>Según Google; generalmente hasta 2 años (verificar en la documentación de Google)</td></tr>
                                    <tr><td>Vercel Analytics</td><td>Analítica (requiere consentimiento)</td><td>Medir visitas y rendimiento de páginas</td><td>Vercel Inc.</td><td>Según Vercel (verificar en su documentación)</td></tr>
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-4 text-sm text-zinc-400">
                            Este inventario se revisa cada vez que se agrega una integración. Si detectás algún elemento que no figure aquí, escribinos desde la página de contacto.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Contenido y recursos de terceros</h2>
                        <p>
                            Además de la analítica, la plataforma carga recursos de terceros necesarios para funciones concretas (por ejemplo, cotizaciones, logos e imágenes de noticias desde proveedores de datos de mercado, y la página de pago de Mercado Pago cuando decidís suscribirte). Al cargarlos, el proveedor puede recibir tu dirección IP y datos técnicos del navegador. No usamos cookies publicitarias ni píxeles de retargeting.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Cómo aceptar, rechazar o cambiar tu elección</h2>
                        <p>
                            Al ingresar por primera vez podés aceptar o rechazar las cookies de analítica con el mismo esfuerzo. Podés cambiar tu decisión en cualquier momento desde el enlace <strong>Preferencias de cookies</strong> al pie de cada página. Tu elección se conserva 12 meses y luego te volvemos a consultar. Si revocás el consentimiento, dejamos de cargar las herramientas de analítica y borramos las cookies de analítica que podamos gestionar.
                        </p>
                        <p className="mt-4">
                            También podés bloquear o borrar cookies desde la configuración de tu navegador. Si bloqueás las cookies necesarias (sesión), no vas a poder iniciar sesión.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
