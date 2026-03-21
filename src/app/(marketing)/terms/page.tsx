import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Términos de Servicio | PRAGMA.investments',
    description: 'Contrato de Adhesión, Gobernanza de Capital y Blindaje de Responsabilidad.',
}

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-4xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Master Service Agreement v4.0</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter uppercase italic leading-none">Términos de <br/><span className="text-emerald-500">Servicio</span></h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-[0.4em] leading-loose">Gobernanza de Capital · Contrato de Adhesión Transversal</p>
                </div>

                <div className="space-y-16 text-zinc-400 leading-relaxed text-[15px] font-medium">
                    <section className="bg-emerald-500/5 p-10 rounded-[48px] border border-emerald-500/10 shadow-inner">
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.4em] text-center">Cláusula de Sometimiento Transversal y Simultáneo</h2>
                        <p className="text-sm italic text-zinc-300 text-center leading-relaxed">
                            "La aceptación de los presentes términos rige y somete al usuario de forma <span className="text-emerald-400 font-black">transversal, persistente y simultánea</span> a lo largo de toda la infraestructura de PRAGMA.investments. Este blindaje legal cubre cada vista, formulario, transacción financiera, lógica de cálculo, carga de activos y endpoint de la plataforma. La interacción con cualquier componente del sistema constituye una ratificación incondicional de este contrato, sin que exista ruta de escape legal ante el desconocimiento de las cláusulas."
                        </p>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            01. Naturaleza No Financiera y Exclusión de Asesoría
                        </h2>
                        <p className="mb-4">
                            PRAGMA.investments es una herramienta de <span className="text-white">visualización narrativa y gobernanza de datos</span>. El usuario reconoce de forma irrevocable que:
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-sm">
                            <li><span className="text-white font-bold">PRAGMA no es un asesor financiero:</span> Ninguna métrica, gráfico o simulación constituye una recomendación de inversión.</li>
                            <li><span className="text-white font-bold">Errores de Mercado:</span> PRAGMA no es responsable por discrepancias entre sus datos visualizados y la realidad de los mercados (BCBA, BYMA, NYSE, etc.).</li>
                            <li><span className="text-white font-bold">Autonomía Decisoria:</span> El usuario asume el riesgo total de sus decisiones operativas, deslindando a PRAGMA de cualquier pérdida de capital.</li>
                        </ul>
                    </section>

                    <section className="bg-zinc-900/40 p-8 rounded-[40px] border border-white/5 shadow-2xl">
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.3em]">02. Régimen de Suscripción y Derecho de Admisión</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
                            <div className="space-y-4">
                                <p><span className="text-white font-bold text-[10px] uppercase block tracking-widest mb-1">Pagos y Renovación</span> El acceso a funciones "Alpha/Premium" se rige por suscripciones procesadas vía Mercado Pago. La falta de pago faculta a PRAGMA a la <span className="text-red-400">suspensión inmediata y sin previo aviso</span> del endpoint del usuario.</p>
                                <p><span className="text-white font-bold text-[10px] uppercase block tracking-widest mb-1">No Reembolsabilidad</span> Al ser un servicio de consumo digital instantáneo, el usuario renuncia a cualquier derecho de retracto una vez efectuado el periodo de acceso.</p>
                            </div>
                            <div className="space-y-4">
                                <p><span className="text-white font-bold text-[10px] uppercase block tracking-widest mb-1">Terminación Discrecional</span> PRAGMA se reserva el "Derecho de Admisión Digital", pudiendo revocar licencias de uso ante comportamientos sospechosos de abuso de API o scraping, sin necesidad de justificación técnica.</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            03. Limitación de Responsabilidad de Máximo Espectro
                        </h2>
                        <div className="p-8 rounded-[32px] bg-red-500/5 border border-red-500/10 space-y-4">
                            <p className="text-xs uppercase font-black text-red-400 tracking-widest">Aviso de Inviolabilidad de PRAGMA:</p>
                            <p className="text-[13px] italic leading-loose">
                                "En ningún caso PRAGMA, sus desarrolladores o socios serán responsables por daños directos, indirectos, incidentales, punitivos o consecuentes (incluyendo, pero no limitado a, pérdida de beneficios financieros, pérdida de datos, interrupción de negocio o cualquier otra pérdida pecuniaria) derivados del uso o la imposibilidad de uso de la plataforma, incluso si se ha advertido de la posibilidad de tales daños."
                            </p>
                        </div>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            04. Cláusula de Indemnidad y Blindaje de Litigio
                        </h2>
                        <p>
                            El usuario se obliga a defender, indemnizar y mantener indemne a PRAGMA frente a cualquier reclamo, demanda, multa, sanción o acción legal (incluyendo honorarios legales astronómicos) que surja de su uso indebido de los datos, violación de estos términos o vulneración de derechos de terceros.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-[11px] font-black text-white mb-6 uppercase tracking-[0.3em] flex items-center gap-4">
                            <span className="w-10 h-[1px] bg-emerald-500/30" />
                            05. Jurisdicción y Resolución Hermética de Disputas
                        </h2>
                        <div className="space-y-4">
                            <p>Cualquier controversia será sometida a los <span className="text-white font-bold italic underline decoration-emerald-500/30 underline-offset-4">Tribunales Ordinarios en lo Comercial de la Ciudad Autónoma de Buenos Aires, República Argentina</span>, con renuncia expresa a cualquier otro fuero.</p>
                            <p className="text-xs text-zinc-500">Se establece un periodo obligatorio de "Negociación Amigable" de noventa (90) días hábiles previo a cualquier acción judicial, bajo pena de inadmisibilidad de la demanda.</p>
                        </div>
                    </section>
                </div>

                <div className="mt-24 pt-10 border-t border-white/5 text-center">
                    <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.6em]">
                        DOCUMENTO VINCULANTE FIRMADO DIGITALMENTE POR INTERACCION
                    </p>
                </div>
            </div>
        </div>
    )
}
