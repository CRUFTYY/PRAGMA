import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Aviso Legal | PRAGMA.investments',
    description: 'Manifiesto de Transparencia, Titularidad y Blindaje de Propiedad Intelectual.',
}

export default function LegalNoticePage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-900/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Corporate Blindaje v2.1</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase italic leading-none">Aviso <br/><span className="text-emerald-500">Legal</span></h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-[0.4em] leading-loose">Estructura de Titularidad y Régimen de Responsabilidad</p>
                </div>

                <div className="space-y-20 text-zinc-400 leading-relaxed font-medium text-[15px]">
                    <section className="group">
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            01. Titularidad y Naturaleza Jurídica
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full" />
                                <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4">Ecosistema Digital</h3>
                                <p className="mb-4 text-sm">PRAGMA.investments opera como un ecosistema tecnológico distribuido bajo la titularidad de <span className="text-white font-bold">PRAGMA.investments Project</span> (Liderado por Elías Mateo).</p>
                                <p className="text-xs text-zinc-500 italic">Dada la naturaleza Cloud-Native de la plataforma, la gestión operativa se centraliza en Buenos Aires, Argentina, sin que ello implique la renuncia a la protección jurisdiccional global de sus activos digitales.</p>
                            </div>
                            <div className="bg-zinc-900/40 border border-white/5 p-8 rounded-[40px] shadow-2xl space-y-4">
                                <div>
                                    <span className="text-zinc-500 text-[9px] uppercase block tracking-widest mb-1 font-black">Contacto Corporativo</span>
                                    <p className="text-white text-sm font-bold italic underline decoration-emerald-500/30">help.pragma@gmail.com</p>
                                </div>
                                <div className="pt-4 border-t border-white/5">
                                    <span className="text-zinc-500 text-[9px] uppercase block tracking-widest mb-1 font-black">Identificación Fiscal</span>
                                    <p className="text-white text-sm font-bold">[DATOS EN RESERVA - DISPONIBLES BAJO REQUERIMIENTO JUDICIAL]</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            02. Inviolabilidad de la Propiedad Intelectual
                        </h2>
                        <div className="space-y-6">
                            <p>
                                Todo el contenido subyacente y periférico de PRAGMA.investments, abarcando de forma exhaustiva: <span className="text-white">el código fuente, algoritmos de cálculo, lógica de interdependencia de datos, arquitectura de la información, diseño visual (UI), experiencia de usuario (UX), tipografías personalizadas y micro-interacciones</span>, constituye un Activo de Propiedad Intelectual blindado.
                            </p>
                            <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-3xl">
                                <p className="text-xs text-zinc-300 font-bold mb-2 uppercase tracking-widest">Prohibición Draconiana de Ingeniería Inversa:</p>
                                <p className="text-[13px] italic">Queda estrictamente prohibida cualquier tentativa de descompilación, "web scraping", obtención de metadatos de las APIs internas o replicación de la lógica de "Gobernanza de Capital Sistémica" fuera del entorno controlado de la plataforma.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            03. Exclusión de Responsabilidad de Grado Industrial
                        </h2>
                        <div className="space-y-6">
                            <p>
                                PRAGMA.investments no garantiza, bajo ninguna circunstancia, la disponibilidad ininterrumpida de sus servicios ni la infalibilidad de los datos de mercado obtenidos de proveedores externos. El uso de la plataforma se realiza bajo el régimen de <span className="text-white font-black italic">"As-Is" / "Tales como están"</span>.
                            </p>
                            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold uppercase tracking-tighter">
                                <li className="p-4 bg-white/5 rounded-xl border-l border-emerald-500/50">Exclusión por ciberataques externos</li>
                                <li className="p-4 bg-white/5 rounded-xl border-l border-emerald-500/50">Exclusión por fallos en la infraestructura (Vercel/Supabase)</li>
                                <li className="p-4 bg-white/5 rounded-xl border-l border-emerald-500/50">Exclusión por latencia en APIs de mercado</li>
                                <li className="p-4 bg-white/5 rounded-xl border-l border-emerald-500/50">Exclusión por errores en la carga manual del usuario</li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            04. Régimen de Enlaces y Endpoints
                        </h2>
                        <p>
                            La integración técnica de pasarelas (Mercado Pago), brókers o ALyC no constituye una asociación legal. PRAGMA.investments se deslinda de cualquier responsabilidad sobre el flujo de datos que transite fuera de su infraestructura controlada, siendo el usuario el único responsable de validar la seguridad de los destinos de enrutado.
                        </p>
                    </section>

                    <div className="pt-20 border-t border-white/5 flex flex-col items-center gap-4">
                        <div className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.5em] text-center">
                            SISTEMA PROTEGIDO POR LEYES INTERNACIONALES DE PROPIEDAD INTELECTUAL
                        </div>
                        <div className="text-[10px] text-zinc-500 font-bold">
                            PRAGMA © {new Date().getFullYear()} · REPUBLICA ARGENTINA · GLOBAL DISTRIBUTION
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
