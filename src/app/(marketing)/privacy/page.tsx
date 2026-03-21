import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Privacidad | PRAGMA.investments',
    description: 'Régimen de Blindaje de Datos, Trazabilidad Microscópica y Seguridad de Infraestructura.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-emerald-900/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Data Armor v3.2</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase italic leading-none">Política de <br/><span className="text-emerald-500">Privacidad</span></h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-[0.4em] leading-loose">Gobierno de Datos · Estándar Draconiano (RGPD+ / Ley 25.326)</p>
                </div>

                <div className="space-y-16 text-zinc-400 leading-relaxed text-[15px] font-medium">
                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            01. Trazabilidad Quirúrgica de Nodos de Datos
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                { title: "Identidad (OAuth)", desc: "Nombre, Email, Avatar, UID Único.", flow: "Auth Dinámica" },
                                { title: "Activos Manuales", desc: "Carteras, Costos, Fechas, Cantitades.", flow: "Renderizado Algorítmico" },
                                { title: "Telemetría (GA4)", desc: "IP Anonimizada, User-Agent, Eventos DOM.", flow: "Optimización UX" },
                                { title: "Pagos (MP)", desc: "ID Transacción, Status, Medio de Pago (no tarjeta).", flow: "Gestión de Licencias" },
                                { title: "Alertas Email", desc: "Logs de entrega, Aperturas, Click-through.", flow: "Market Intelligence" },
                                { title: "Logs Servidor", desc: "Consultas SQL, Timestamps, Errores.", flow: "Mantenimiento Crítico" }
                            ].map((node, i) => (
                                <div key={i} className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 space-y-3">
                                    <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{node.title}</h3>
                                    <p className="text-xs">{node.desc}</p>
                                    <p className="text-[9px] text-zinc-600 font-bold italic uppercase">{node.flow}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="bg-zinc-900/40 p-10 rounded-[48px] border border-white/5">
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em]">02. Blindaje de Seguridad y Encriptación</h2>
                        <div className="space-y-6">
                            <p>PRAGMA utiliza una arquitectura de seguridad de grado bancario para neutralizar vectores de ataque:</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <span className="text-white font-bold text-xs uppercase block tracking-widest">En Reposo (At Rest)</span>
                                    <p className="text-xs italic">Cifrado <span className="text-emerald-400 font-bold">AES-256</span> en todos los volúmenes de base de datos vinculados a Supabase.</p>
                                </div>
                                <div className="space-y-2">
                                    <span className="text-white font-bold text-xs uppercase block tracking-widest">En Tránsito (In Transit)</span>
                                    <p className="text-xs italic">Protocolo <span className="text-emerald-400 font-bold">TLS 1.3</span> forzado en cada endpoint y comunicación entre microservicios.</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            03. Ciclo de Vida y Retención Mandataria
                        </h2>
                        <p className="mb-4">
                            Bajo criterios de blindaje legal comercial, PRAGMA establece un periodo de retención de <span className="text-white font-black underline decoration-emerald-500/30 underline-offset-4">diez (10) años</span> para los registros transaccionales y de auditoría interna tras el cierre de la cuenta del usuario.
                        </p>
                        <p className="text-xs text-zinc-500 italic">Este plazo garantiza la defensa jurídica de la plataforma ante eventuales reclamos retroactivos o auditorías gubernamentales.</p>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            04. Sub-procesadores y Flujo Transatlántico
                        </h2>
                        <p className="mb-6">Los datos son transferidos internacionalmente a entidades bajo marcos de seguridad certificados (Privacy Frameworks & SCCs):</p>
                        <div className="space-y-2">
                            {[
                                { n: "Supabase Inc.", l: "EE.UU.", p: "Gestión de Datos & RLS" },
                                { n: "Vercel Inc.", l: "EE.UU.", p: "Infraestructura Cloud / Edge" },
                                { n: "Google LLC", l: "EE.UU.", p: "Analítica Progresiva" },
                                { n: "Mercado Pago S.R.L.", l: "Argentina", p: "Pasarela de Pagos" },
                                { n: "Gmail / Nodemailer", l: "EE.UU.", p: "Notificaciones & Alertas" }
                            ].map((p, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl text-[11px]">
                                    <span className="text-white font-bold">{p.n}</span>
                                    <span className="text-zinc-600 font-black uppercase tracking-tighter">{p.l}</span>
                                    <span className="text-zinc-500 italic">{p.p}</span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-8 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            05. Ejercicio de Derechos ARCO+
                        </h2>
                        <p className="mb-6">Como titular, usted mantiene el control absoluto sobre su información. Cualquier solicitud de Acceso, Rectificación, Supresión u Oposición debe enviarse a:</p>
                        <div className="p-8 rounded-[40px] border border-emerald-500/20 bg-emerald-500/5 text-center">
                            <p className="text-white font-black text-lg mb-2 italic">help.pragma@gmail.com</p>
                            <p className="text-zinc-500 text-[10px] uppercase tracking-[0.2em]">Asunto Mandatario: <span className="text-white font-bold underline">DERECHO DE DATOS</span></p>
                        </div>
                    </section>
                </div>

                <div className="mt-32 pt-10 border-t border-white/5 text-center">
                    <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.4em]">
                        CERTIFICACIÓN DE PRIVACIDAD SISTÉMICA PRAGMA-X
                    </p>
                </div>
            </div>
        </div>
    )
}
