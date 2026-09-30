import prisma from '@/lib/prisma'
import { LEGAL_VERSIONS, type LegalDocument } from '@/lib/legal-versions'

/**
 * Registra que el usuario aceptó las versiones vigentes de los documentos indicados.
 * Solo agrega filas (las repetidas se ignoran). Nunca lanza: un fallo de registro
 * no debe bloquear el inicio de sesión ni el pago.
 */
export async function recordLegalAcceptance(
    userId: string,
    documents: LegalDocument[],
    source: 'signup' | 'checkout'
): Promise<void> {
    try {
        await prisma.legal_acceptances.createMany({
            data: documents.map((document) => ({
                user_id: userId,
                document,
                version: LEGAL_VERSIONS[document],
                source,
            })),
            skipDuplicates: true,
        })
    } catch (e) {
        console.error('[legal] No se pudo registrar la aceptación:', e instanceof Error ? e.message : 'error')
    }
}
