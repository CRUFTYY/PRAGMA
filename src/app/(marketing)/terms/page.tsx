import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Términos de Servicio',
    description: 'Condiciones de uso y contrato de suscripción de PRAGMA.investments.',
}

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-emerald-500/30 font-light">
            <LegalHeader />
            {/* Ambient Background */}
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/5 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-16 border-b border-white/5 pb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-px w-8 bg-emerald-500" />
                        <span className="text-[10px] uppercase font-black tracking-[0.3em] text-emerald-500">Service Agreement</span>
                    </div>
                    <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tighter uppercase italic">Términos de Servicio</h1>
                    <p className="text-zinc-500 text-sm font-medium uppercase tracking-widest leading-loose">Contrato de Suscripción y Gobernanza de Capital</p>
                </div>

                <div className="space-y-12 text-zinc-400 leading-relaxed text-[15px]">
                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">1. Naturaleza del Ecosistema</h2>
                        <p>
                            PRAGMA.investments proporciona herramientas de <span className="text-white font-bold italic">Gobernanza de Capital Sistémica</span>. Al acceder a la plataforma, el usuario reconoce que PRAGMA no es una entidad financiera, ALyC, ni asesor de inversiones. La plataforma es un entorno de análisis narrativo y visualización de datos transaccionales.
                        </p>
                    </section>

                    <section className="bg-zinc-900/30 p-8 rounded-[32px] border border-white/5">
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">2. Modelo de Suscripción</h2>
                        <p className="mb-4">
                            El acceso a funcionalidades avanzadas se rige por un modelo de suscripción periódica manejado a través de <span className="text-white">Mercado Pago</span>. 
                        </p>
                        <ul className="list-disc pl-5 space-y-2 text-sm">
                            <li><span className="text-white font-bold">Pagos:</span> Se procesan en moneda local o según lo dispuesto por la pasarela.</li>
                            <li><span className="text-white font-bold">Cancelación:</span> El usuario puede revocar su suscripción en cualquier momento desde su dashboard; el acceso se mantendrá hasta el fin del periodo abonado.</li>
                            <li><span className="text-white font-bold">Reembolsos:</span> Dada la naturaleza digital del servicio, no se emiten reembolsos una vez consumido el periodo de acceso.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">3. Responsabilidad sobre Datos Financieros</h2>
                        <p className="mb-4">
                            Actualmente, la carga de activos es <span className="text-white underline decoration-emerald-500/30 underline-offset-4">manual</span>. El usuario es el único responsable de la veracidad de los datos introducidos. 
                        </p>
                        <div className="p-6 rounded-2xl bg-red-500/5 border border-red-500/10 text-zinc-500 text-sm italic">
                            <strong className="text-red-400 uppercase text-[10px] block mb-2 tracking-widest">Descargo de Responsabilidad Incondicional:</strong>
                            PRAGMA.investments no se responsabiliza por decisiones de inversión, pérdidas de capital o errores en el mercado financiero basados en las visualizaciones de la app. Los cálculos son simulaciones narrativas y no deben considerarse consejos financieros.
                        </div>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">4. Licencia de Visualización Personal</h2>
                        <p>
                            Se otorga una licencia limitada, no transferible y revocable para utilizar el dashboard con fines personales. Se prohíbe explícitamente el uso de las gráficas de PRAGMA para la captación de inversores terceros o cualquier actividad regulada por la CNV sin autorización.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-sm font-black text-white mb-4 uppercase tracking-[0.2em]">5. Jurisdicción y Resolución de Conflictos</h2>
                        <p>
                            Para cualquier controversia derivada del presente contrato, las partes se someten a la jurisdicción de los <span className="text-white">Tribunales Ordinarios en lo Comercial de la Ciudad Autónoma de Buenos Aires</span>, República Argentina, renunciando a cualquier otro fuero o jurisdicción que pudiera corresponderles.
                        </p>
                    </section>
                </div>

                <div className="mt-16 text-center">
                    <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">
                        Última revisión: Marzo 2026
                    </p>
                </div>
            </div>
        </div>
    )
}
