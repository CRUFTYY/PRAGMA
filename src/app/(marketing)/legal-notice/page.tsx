import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Aviso Legal',
    description: 'Información legal, titularidad y cumplimiento normativo de PRAGMA.investments.',
}

export default function LegalNoticePage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-900/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Legal Compliance</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter italic uppercase underline decoration-emerald-500/20 underline-offset-8">Aviso Legal</h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest">Transparencia y Titularidad · BA, Argentina</p>
                </div>

                <div className="space-y-12 text-zinc-400 leading-relaxed font-medium text-[15px]">
                    <section className="group">
                        <h2 className="text-sm font-black text-white mb-6 uppercase tracking-[0.2em] flex items-center gap-3 group-hover:text-emerald-400 transition-colors">
                            <span className="text-emerald-500/50 italic">01.</span> Identidad del Titular
                        </h2>
                        <div className="bg-white/5 border border-white/5 p-8 rounded-[32px] space-y-4 shadow-2xl">
                            <p>En cumplimiento de los estándares internacionales de transparencia y la normativa vigente en la República Argentina, se informan los datos del titular:</p>
                            <ul className="space-y-3 font-bold text-white">
                                <li className="flex items-start gap-3">
                                    <span className="text-emerald-500 text-xs mt-1.5">●</span>
                                    <div>
                                        <span className="text-zinc-500 text-[10px] uppercase block tracking-widest mb-1">Titular Responsable</span>
                                        PRAGMA.investments Project (Representado por Elías Mateo)
                                    </div>
                                </li>
                                <li className="flex items-start gap-3 border-t border-white/5 pt-3">
                                    <span className="text-emerald-500 text-xs mt-1.5">●</span>
                                    <div>
                                        <span className="text-zinc-500 text-[10px] uppercase block tracking-widest mb-1">C.U.I.T. / Identificación</span>
                                        [Completar con CUIT/DNI según corresponda]
                                    </div>
                                </li>
                                <li className="flex items-start gap-3 border-t border-white/5 pt-3">
                                    <span className="text-emerald-500 text-xs mt-1.5">●</span>
                                    <div>
                                        <span className="text-zinc-500 text-[10px] uppercase block tracking-widest mb-1">Sede Operativa</span>
                                        Ciudad Autónoma de Buenos Aires, Argentina.
                                    </div>
                                </li>
                                <li className="flex items-start gap-3 border-t border-white/5 pt-3">
                                    <span className="text-emerald-500 text-xs mt-1.5">●</span>
                                    <div>
                                        <span className="text-zinc-500 text-[10px] uppercase block tracking-widest mb-1">Contacto Directo</span>
                                        help.pragma@gmail.com
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em] flex items-center gap-3">
                            <span className="text-emerald-500/50 italic">02.</span> Propiedad Intelectual de Activos UI/UX
                        </h2>
                        <p className="mb-4">
                            Todo el ecosistema visual, incluyendo pero no limitado a: <span className="text-white">arquitectura de la información, diseño de interfaces (UI/UX), lógica algorítmica de los widgets, tipografía personalizada, paletas cromáticas y activos multimedia</span>, es propiedad exclusiva de PRAGMA.investments.
                        </p>
                        <p className="bg-zinc-900/50 p-6 rounded-2xl border-l-2 border-emerald-500 text-sm italic">
                            Queda estrictamente prohibida la ingeniería inversa, el scraping automatizado de las APIs de visualización o la reproducción total/parcial de la estética de la plataforma con fines comerciales o competitivos sin previa autorización escrita.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em] flex items-center gap-3">
                            <span className="text-emerald-500/50 italic">03.</span> Exclusión de Responsabilidad Técnica
                        </h2>
                        <p>
                            PRAGMA.investments no garantiza la infalibilidad técnica absoluta frente a ataques externos o interrupciones de servicios de terceros (como Supabase o Vercel). No obstante, se compromete a mantener estándares de seguridad de grado industrial (RLS, cifrado TLS 1.3) para mitigar riesgos de vulnerabilidades.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em] flex items-center gap-3">
                            <span className="text-emerald-500/50 italic">04.</span> Enlaces a Terceros
                        </h2>
                        <p>
                            La plataforma puede integrar enlaces a entidades bancarias, brókers o ALyC. PRAGMA.investments no asume responsabilidad por la integridad, seguridad o veracidad de los entornos web de dichas terceras partes, operando estas de forma independiente a nuestro stack tecnológico.
                        </p>
                    </section>

                    <div className="pt-12 border-t border-white/5 text-[10px] text-zinc-600 font-black uppercase tracking-widest text-center">
                        PRAGMA © {new Date().getFullYear()} · Todos los derechos reservados
                    </div>
                </div>
            </div>
        </div>
    )
}
