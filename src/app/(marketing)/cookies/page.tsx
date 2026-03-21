import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Cookies',
    description: 'Auditoría técnica de trackers y cookies de PRAGMA.investments.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Technical Audit</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter uppercase italic">Política de Cookies</h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest leading-loose">Gestión de Trackers y Almacenamiento Local</p>
                </div>

                <div className="space-y-12 text-zinc-400 leading-relaxed text-[15px]">
                    <section>
                        <h2 className="text-sm font-black text-white mb-6 uppercase tracking-[0.2em]">1. Definición Técnica</h2>
                        <p>
                            PRAGMA.investments utiliza cookies y tecnologías de almacenamiento (localStorage/sessionStorage) para garantizar la integridad de la sesión, analizar el rendimiento del árbol DOM y personalizar la experiencia financiera.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-6 uppercase tracking-[0.2em]">2. Inventario de Trackers</h2>
                        <div className="overflow-x-auto rounded-[32px] border border-white/5 bg-white/5 p-1">
                            <table className="w-full text-[11px] text-left">
                                <thead className="text-[9px] uppercase font-black tracking-widest text-zinc-500 border-b border-white/5">
                                    <tr>
                                        <th className="px-6 py-4">Cookie / ID</th>
                                        <th className="px-6 py-4">Propósito</th>
                                        <th className="px-6 py-4">Origen</th>
                                        <th className="px-6 py-4">Caducidad</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 font-medium">
                                    <tr>
                                        <td className="px-6 py-4 text-white font-bold">sb-access-token</td>
                                        <td className="px-6 py-4">Autenticación (JWT)</td>
                                        <td className="px-6 py-4 italic">Supabase</td>
                                        <td className="px-6 py-4">Sesión</td>
                                    </tr>
                                    <tr>
                                        <td className="px-6 py-4 text-white font-bold">_ga</td>
                                        <td className="px-6 py-4">Analítica de Tráfico</td>
                                        <td className="px-6 py-4 italic">Google</td>
                                        <td className="px-6 py-4">2 Años</td>
                                    </tr>
                                    <tr>
                                        <td className="px-6 py-4 text-white font-bold">_mp_v2</td>
                                        <td className="px-6 py-4">Prevención Fraude</td>
                                        <td className="px-6 py-4 italic">Mercado Pago</td>
                                        <td className="px-6 py-4">Persistente</td>
                                    </tr>
                                    <tr>
                                        <td className="px-6 py-4 text-white font-bold">pragma_consent</td>
                                        <td className="px-6 py-4">Preferencias de Privacidad</td>
                                        <td className="px-6 py-4 italic">Propia</td>
                                        <td className="px-6 py-4">1 Año</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="bg-emerald-500/5 p-8 rounded-[32px] border border-emerald-500/10">
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">3. Gestión de Consentimiento Granular</h2>
                        <p className="mb-4">
                            Implementamos un sistema de bloqueo preventivo. Hasta que usted no otorgue su conformidad explícita en el <span className="text-white font-bold">Panel de Configuración</span>, los scripts de analítica (Google/Vercel) y marketing no se inyectarán en su navegador.
                        </p>
                        <p className="text-xs text-zinc-500 italic">
                            Nota: Las cookies técnicas son estrictamente necesarias para el funcionamiento del dashboard y no dependen de la aceptación del usuario.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">4. Revocación</h2>
                        <p>
                            Usted puede resetear sus preferencias legales borrando el almacenamiento local del navegador (localStorage) para el dominio <span className="text-white italic">pragma.investments</span> o mediante la herramienta de configuración integrada en el pie de página.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
