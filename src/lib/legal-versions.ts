/** Versiones vigentes de los documentos legales. Actualizar junto con el texto publicado. */
export const LEGAL_VERSIONS = {
    terms: '2.0.0',
    privacy: '2.0.0',
    refunds: '1.0.0',
    cookies: '2.0.0',
} as const

export type LegalDocument = keyof typeof LEGAL_VERSIONS
