import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
    title: 'Política de Reembolsos y Cancelación',
    description: 'Cómo funcionan los pagos, la cancelación y los reembolsos del Plan PRO de PRAGMA.investments.',
}

export default function RefundsPage() {
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-emerald-900/10 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12 border-b border-zinc-800 pb-8">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Reembolsos y Cancelación</h1>
                    <p className="text-zinc-400 text-lg">Versión 1.0.0 — Última actualización: septiembre 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Regla general: no hay reembolsos</h2>
                        <p>
                            El Plan PRO da acceso inmediato a contenido y servicios digitales. Por eso, como regla general, <strong>los pagos ya realizados no se reembolsan</strong>, ni total ni parcialmente, y no se prorratea el período abonado cuando cancelás.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Excepciones que reconocemos</h2>
                        <p className="mb-3">Lo anterior no limita los derechos que la ley te reconoce y que no pueden renunciarse. En particular, reembolsamos:</p>
                        <ul className="list-disc pl-6 space-y-2 text-zinc-400">
                            <li>Cobros duplicados o realizados por error, o cobros posteriores a una cancelación efectuada a tiempo.</li>
                            <li>Cobros no autorizados por vos, una vez verificados.</li>
                            <li>Los casos en que la normativa aplicable a tu país de residencia te reconozca un derecho de arrepentimiento o de desistimiento que no pueda excluirse por contrato. Algunas jurisdicciones (por ejemplo, la Unión Europea y Argentina) reconocen ese derecho en ciertos contratos a distancia, con condiciones y excepciones que dependen de la ley aplicable. En esos casos, se aplicará esa ley y no esta política.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Acceso inmediato y aceptación expresa</h2>
                        <p>
                            Antes de pagar te pedimos que confirmes que solicitás el acceso inmediato al Plan PRO y que entendés esta política, incluido que, cuando la ley lo permita, el acceso inmediato puede hacerte perder el derecho de desistimiento. Sin esa confirmación no se inicia el pago.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Cómo cancelar</h2>
                        <p>
                            Podés cancelar la renovación automática en cualquier momento desde <strong>Configuración</strong> dentro del dashboard o desde tu cuenta de Mercado Pago. La cancelación evita futuros cobros y mantiene el acceso PRO hasta el final del período ya pagado.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Cómo pedir una revisión</h2>
                        <p>
                            Si creés que te corresponde un reembolso, escribinos desde la <Link href="/contact" className="text-blue-400 underline underline-offset-4">página de contacto</Link> indicando el email de tu cuenta, la fecha del cobro y el motivo. Respondemos dentro de un plazo razonable. Los reembolsos aprobados se devuelven por el mismo medio de pago mediante Mercado Pago; los plazos de acreditación dependen de Mercado Pago y de tu entidad emisora.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">6. Precios y moneda</h2>
                        <p>
                            Los precios se muestran en dólares estadounidenses y el cobro se realiza en pesos argentinos según la cotización vigente al iniciar el pago, tal como se informa en la página de <Link href="/pricing" className="text-blue-400 underline underline-offset-4">precios</Link>. Consultá también los <Link href="/terms" className="text-blue-400 underline underline-offset-4">Términos de Servicio</Link>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
