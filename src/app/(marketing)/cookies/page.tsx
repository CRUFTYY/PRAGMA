import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Cookies | PRAGMA.investments',
    description: 'Auditoría Técnica de Trackers, Almacenamiento Local y Gestión de Consentimiento.',
}

export default function CookiesPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Technical Audit v1.4</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase italic leading-none">Política de <br/><span className="text-emerald-500">Cookies</span></h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-[0.4em] leading-loose">Gestión de Trackers · Auditoría de Almacenamiento Local</p>
                </div>

                <div className="space-y-16 text-zinc-400 leading-relaxed text-[15px] font-medium">
                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            01. Definición y Alcance Técnico
                        </h2>
                        <p>
                            PRAGMA.investments utiliza identificadores digitales y tecnologías de almacenamiento local para garantizar la persistencia de la sesión, la integridad del flujo transaccional y el análisis de rendimiento. Estas tecnologías incluyen <span className="text-white">Cookies de sesión, LocalStorage y SessionStorage</span>, distribuidos en un entorno Cloud-Native.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            02. Inventario Microscópico de Trackers
                        </h2>
                        <div className="overflow-x-auto rounded-[40px] border border-white/5 bg-zinc-900/40 p-1 shadow-2xl">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-[9px] uppercase font-black tracking-[0.3em] text-zinc-500 border-b border-white/5">
                                        <th className="px-8 py-6">Identificador</th>
                                        <th className="px-8 py-6">Función Específica</th>
                                        <th className="px-8 py-6">Proveedor / Origen</th>
                                        <th className="px-8 py-6">TTL (Caducidad)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 text-[11px]">
                                    <tr className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5 text-white font-bold italic">sb-access-token</td>
                                        <td className="px-8 py-5">Persistencia de Sesión JWT</td>
                                        <td className="px-8 py-5 text-zinc-500 uppercase">Supabase</td>
                                        <td className="px-8 py-5 uppercase">Sesión</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5 text-white font-bold italic">_ga / _ga_*</td>
                                        <td className="px-8 py-5">IDs de Usuario de Analítica</td>
                                        <td className="px-8 py-5 text-zinc-500 uppercase">Google Analytics</td>
                                        <td className="px-8 py-5 uppercase italic text-emerald-500/70">2 Años</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5 text-white font-bold italic">_mp_v2_f</td>
                                        <td className="px-8 py-5">Fingerprinting de Prevención de Fraude</td>
                                        <td className="px-8 py-5 text-zinc-500 uppercase">Mercado Pago</td>
                                        <td className="px-8 py-5 uppercase italic">Persistente</td>
                                    </tr>
                                    <tr className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-5 text-white font-bold italic">pragma_consent_v1</td>
                                        <td className="px-8 py-5">Token de Estado de Privacidad</td>
                                        <td className="px-8 py-5 text-zinc-500 uppercase italic">Pragma Native</td>
                                        <td className="px-8 py-5 uppercase">1 Año</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <section className="bg-emerald-500/5 p-10 rounded-[48px] border border-emerald-500/10 shadow-inner translate-y-2">
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.4em] text-emerald-400">03. Arquitectura del Bloqueo Preventivo</h2>
                        <p className="mb-4 text-[14px] leading-relaxed italic">
                            "Bajo los estándares del RGPD, PRAGMA implementa una lógica de <span className="text-white font-black">inyección condicional de scripts</span>. Los recursos de terceros (Analytics, Tracking) permanecen en estado de latencia absoluta hasta que el usuario emite una señal de consentimiento positivo. La ausencia de acción equivale a un bloqueo persistente."
                        </p>
                        <p className="text-xs text-zinc-600 font-bold uppercase tracking-widest">Excepción: Cookies técnicas esenciales necesarias para el renderizado del DOM se inyectan automáticamente.</p>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            04. Revocación de Consentimiento
                        </h2>
                        <p>
                            El usuario puede ejecutar un "Purge" de sus preferencias legales en cualquier momento. PRAGMA facilita esta acción mediante el Panel de Configuración de Privacidad o mediante la eliminación manual de los objetos de almacenamiento local para el dominio <span className="text-white italic">pragma.investments</span>.
                        </p>
                    </section>
                </div>

                <div className="mt-32 pt-10 border-t border-white/5 text-center">
                    <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.5em]">
                        AUDITORIA TECNICA DE PRIVACIDAD COMPLETA
                    </p>
                </div>
            </div>
        </div>
    )
}
