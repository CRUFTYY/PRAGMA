import { Metadata } from 'next'
import { LegalHeader } from '@/components/legal-header'

export const metadata: Metadata = {
    title: 'Política de Privacidad',
    description: 'Política de privacidad y manejo de datos de PRAGMA.investments.',
}

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-blue-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-3xl mx-auto relative z-10">
                <div className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Política de Privacidad</h1>
                    <p className="text-zinc-400 text-lg">Última actualización: Febrero 2026</p>
                </div>

                <div className="space-y-8 text-zinc-300 leading-relaxed font-light">
                <div className="space-y-8 text-zinc-300 leading-relaxed font-light text-justify">
                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">1. Responsable del Tratamiento y Delegado de Protección de Datos (DPO)</h2>
                        <p className="mb-4">
                            El responsable del tratamiento de sus datos personales es <span className="text-white font-medium">PRAGMA.investments Project</span>. Debido a la naturaleza sensible de la información financiera procesada, hemos designado un protocolo de supervisión técnica que actúa como oficina de privacidad. Para ejercer sus derechos, puede contactar a nuestro DPO en <span className="text-white underline decoration-blue-500/50">help.pragma@gmail.com</span>.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">2. Inventario Quirúrgico de Datos y Finalidades</h2>
                        <p className="mb-4 text-sm text-zinc-400">
                            Procesamos datos bajo las bases legales de ejecución contractual (Art. 6.1.b RGPD) y cumplimiento de obligaciones legales. El flujo de datos se categoriza en:
                        </p>
                        <ul className="list-disc pl-6 space-y-4 text-zinc-400 text-sm">
                            <li><strong className="text-white">Nodos de Identidad:</strong> Correo electrónico y metadatos de sesión obtenidos vía Google OAuth para la creación persistente del perfil de usuario único.</li>
                            <li><strong className="text-white">Nodos de Patrimonio:</strong> Registros de activos, cantidades, precios de adquisición y "Tesis de Inversión". Estos datos son cifrados en reposo y asociados a un ID de usuario mediante RLS (Row Level Security).</li>
                            <li><strong className="text-white">Tokens y Telemetría:</strong> Captura de tokens de sesión JWT, dirección IP (anonimizada), huella de dispositivo y logs de errores para garantizar la integridad operativa y prevenir el arbitraje hostil.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">3. Infraestructura de Encriptación y Transferencias Internacionales</h2>
                        <p>
                            Sus datos no residen de forma local. Se transfieren y almacenan en infraestructuras de clase mundial con cumplimiento certificado:
                        </p>
                        <ul className="list-disc pl-6 mt-4 space-y-2 text-zinc-400 text-sm">
                            <li><strong className="text-white">Supabase/AWS (Región us-west-2):</strong> Almacenamiento centralizado con encriptación AES-256.</li>
                            <li><strong className="text-white">Vercel Edge:</strong> Procesamiento de lógica de negocio en el borde para mínima latencia y máxima seguridad de red.</li>
                            <li><strong className="text-white">MercadoPago:</strong> Procesamiento de transacciones financieras bajo estándares PCI-DSS. PRAGMA.investments no almacena datos de tarjetas de crédito.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">4. Política de Retención y Derecho al Olvido</h2>
                        <p>
                            Los datos se conservarán mientras la cuenta permanezca activa. Tras una solicitud de baja, se procederá a la **destrucción criptográfica** de los registros vinculados en un plazo máximo de 30 días, salvo aquellos datos que debamos conservar por imperativo legal o fiscal bajo un estado de bloqueo.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-semibold text-white mb-4">5. Blindaje de Derechos ARCO+</h2>
                        <p>
                            Usted mantiene control absoluto sobre sus datos. Puede solicitar el Acceso, Rectificación, Cancelación, Oposición, Portabilidad y Limitación del tratamiento. Cualquier solicitud será procesada con verificación de identidad de doble factor para evitar el secuestro de información (identity hijacking).
                        </p>
                    </section>
                </div>
                </div>
            </div>
        </div>
    )
}
