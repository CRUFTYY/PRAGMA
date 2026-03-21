import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Privacidad',
    description: 'Privacidad y Protección de Datos Personales (Argentina & GDPR) - PRAGMA.investments.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-900/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Data Governance</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter uppercase italic">Política de Privacidad</h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest leading-loose">Protección de Datos · BA, Argentina · GDPR Compliant</p>
                </div>

                <div className="space-y-12 text-zinc-400 leading-relaxed text-[15px]">
                    <section>
                        <h2 className="text-sm font-black text-white mb-6 uppercase tracking-[0.2em]">1. Trazabilidad Microscópica de Datos</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                                <h3 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-3">Nodo: Identidad</h3>
                                <p className="text-xs mb-2">Google/Apple OAuth: Nombre, Email, Avatar.</p>
                                <p className="text-[10px] text-zinc-500 italic">Finalidad: Autenticación dinámica.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                                <h3 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-3">Nodo: Activos Financieros</h3>
                                <p className="text-xs mb-2">Entrada <span className="text-white font-bold">Manual</span> de carteras y transacciones.</p>
                                <p className="text-[10px] text-zinc-500 italic">Finalidad: Renderizado de visualizaciones.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                                <h3 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-3">Nodo: Telemetría</h3>
                                <p className="text-xs mb-2">Google Analytics / Vercel: IP (Anon), User-Agent.</p>
                                <p className="text-[10px] text-zinc-500 italic">Finalidad: Optimización del árbol DOM.</p>
                            </div>
                            <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                                <h3 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest mb-3">Nodo: Comprobantes</h3>
                                <p className="text-xs mb-2">Mercado Pago: Status de pago, ID Transacción.</p>
                                <p className="text-[10px] text-zinc-500 italic">Finalidad: Gestión de suscripciones.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">2. Bases Legales (Art. 6 RGPD)</h2>
                        <ul className="space-y-4">
                            <li className="flex gap-4 p-4 rounded-xl border border-white/5">
                                <span className="text-emerald-500 font-bold italic">01.</span>
                                <div>
                                    <p className="text-white font-bold text-sm mb-1">Ejecución Contractual</p>
                                    <p className="text-xs italic">Necesaria para proveer el servicio de suscripción y dashboard.</p>
                                </div>
                            </li>
                            <li className="flex gap-4 p-4 rounded-xl border border-white/5">
                                <span className="text-emerald-500 font-bold italic">02.</span>
                                <div>
                                    <p className="text-white font-bold text-sm mb-1">Consentimiento Explícito</p>
                                    <p className="text-xs italic">Obtenido mediante el banner granular para analítica y marketing.</p>
                                </div>
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">3. Transferencia Internacional a Sub-procesadores</h2>
                        <p className="mb-6">PRAGMA.investments opera con redundancia global; sus datos pueden viajar a servidores en EE.UU. bajo marcos de seguridad certificados:</p>
                        <div className="space-y-3">
                            {[
                                { name: "Supabase Inc.", role: "Base de Datos y Auth (San Francisco, EE.UU.)" },
                                { name: "Vercel Inc.", role: "Hosting y Serverless (San Francisco, EE.UU.)" },
                                { name: "Google LLC", role: "Analytics (Mountain View, EE.UU.)" },
                                { name: "Mercado Libre S.R.L.", role: "Procesador de Pagos (Argentina)" }
                            ].map((p, idx) => (
                                <div key={idx} className="flex items-center justify-between p-4 border-b border-white/5 text-xs">
                                    <span className="text-white font-bold">{p.name}</span>
                                    <span className="text-zinc-500">{p.role}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">4. Derechos del Titular (Ley 25.326)</h2>
                        <p className="mb-4">Como titular en Argentina o bajo el paraguas del RGPD, usted puede ejercer sus derechos:</p>
                        <div className="flex flex-wrap gap-2">
                            {['Acceso', 'Rectificación', 'Supresión', 'Portabilidad', 'Oposición'].map((d, idx) => (
                                <span key={idx} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/5 text-[10px] font-black uppercase tracking-widest text-emerald-400">
                                    {d}
                                </span>
                            ))}
                        </div>
                        <p className="mt-6">Para solicitudes ARCO+, contactar a <span className="text-white font-bold italic">help.pragma@gmail.com</span> indicando "DERECHO DE DATOS" en el asunto.</p>
                    </section>

                    <div className="bg-red-500/5 p-6 rounded-[32px] border border-red-500/10 text-[11px] italic">
                        PRAGMA.investments no recopila "Datos Sensibles" (salud, política, etc.) según los define la Ley 25.326. La información financiera manual es tratada con confidencialidad absoluta mediante cifrado en reposo (AES-256).
                    </div>
                </div>
            </div>
        </div>
    )
}
