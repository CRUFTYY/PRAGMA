import type { LucideIcon } from 'lucide-react'
import {
    Accessibility,
    Cookie,
    CreditCard,
    FileText,
    Landmark,
    Package,
    RotateCcw,
    ShieldCheck,
    ShieldHalf,
    Trash2,
    UserCheck,
} from 'lucide-react'

// ÚNICA fuente de verdad del sistema legal. El índice /legal, las páginas
// /legal/[slug], el footer, el sitemap y e2e/legal-registry.spec.ts se generan
// desde aquí. Cada slug tiene su archivo en content/legal/<slug>.md.

export type LegalCategory = 'base' | 'comunidad' | 'datos' | 'compras' | 'producto'
export type LegalFormType = 'arco' | 'reporte' | 'general' | 'seguridad' | 'arrepentimiento'

export interface LegalDoc {
    slug: string
    title: string
    /** Una línea, para el índice y la metadata. */
    description: string
    category: LegalCategory
    icon: LucideIcon
    footer: boolean
    form?: LegalFormType
}

export const LEGAL_EMAIL = 'help.pragma@gmail.com'
export const LEGAL_OWNER = 'CRUFTY'
export const SITE_NAME = 'PRAGMA.investments'
/** Lugar que figura al pie de cada documento legal. */
export const LEGAL_PLACE = 'República Argentina'
/**
 * Versión de Términos + Privacidad que el usuario acepta al entrar (se guarda en
 * user_metadata de Supabase). Subirla solo ante un cambio sustancial: obliga a
 * todos a aceptar de nuevo. Debe coincidir con `version` de terminos.md.
 */
export const LEGAL_TERMS_VERSION = '1.0'
/** Plazo de respuesta único para todos los documentos y formularios. */
export const RESPONSE_TIME = 'diez (10) días hábiles'

export const LEGAL_CATEGORIES: { id: LegalCategory; label: string }[] = [
    { id: 'base', label: 'Documentos generales' },
    { id: 'datos', label: 'Tus datos y tu cuenta' },
    { id: 'compras', label: 'Plan PRO y pagos' },
    { id: 'comunidad', label: 'Comunidad' },
    { id: 'producto', label: 'Producto' },
]

export const LEGAL_DOCS: LegalDoc[] = [
    {
        slug: 'terminos',
        title: 'Términos y Condiciones',
        description: 'Condiciones de acceso y uso de la Plataforma, definiciones, responsabilidades y jurisdicción.',
        category: 'base',
        icon: FileText,
        footer: true,
    },
    {
        slug: 'privacidad',
        title: 'Política de Privacidad',
        description: 'Datos Personales tratados, finalidades, bases de licitud, Proveedores, transferencias y plazos de conservación.',
        category: 'base',
        icon: ShieldCheck,
        footer: true,
    },
    {
        slug: 'cookies',
        title: 'Política de Cookies',
        description: 'Inventario de cookies y almacenamiento local, y régimen del consentimiento.',
        category: 'base',
        icon: Cookie,
        footer: true,
    },
    {
        slug: 'aviso',
        title: 'Aviso Legal',
        description: 'Identificación del Titular, propiedad intelectual y procedimiento de notificación y retiro de contenido.',
        category: 'base',
        icon: Landmark,
        footer: true,
        form: 'reporte',
    },
    {
        slug: 'accesibilidad',
        title: 'Declaración de Accesibilidad',
        description: 'Estándar de referencia, grado de conformidad y comunicación de barreras de accesibilidad.',
        category: 'base',
        icon: Accessibility,
        footer: false,
        form: 'general',
    },
    {
        slug: 'licencias',
        title: 'Licencias de Terceros',
        description: 'Componentes de software y tipografías de Terceros incorporados a la Plataforma y sus licencias.',
        category: 'base',
        icon: Package,
        footer: false,
    },
    {
        slug: 'derechos',
        title: 'Ejercicio de Derechos',
        description: 'Procedimiento y plazos para ejercer los derechos de acceso, rectificación, actualización y supresión.',
        category: 'datos',
        icon: UserCheck,
        footer: true,
        form: 'arco',
    },
    {
        slug: 'eliminar-cuenta',
        title: 'Eliminación de la Cuenta',
        description: 'Procedimiento de eliminación de la Cuenta, datos suprimidos y datos conservados.',
        category: 'datos',
        icon: Trash2,
        footer: false,
    },
    {
        slug: 'seguridad',
        title: 'Seguridad y Divulgación Responsable',
        description: 'Medidas de seguridad, incidentes y programa de divulgación responsable de vulnerabilidades.',
        category: 'datos',
        icon: ShieldHalf,
        footer: false,
        form: 'seguridad',
    },
    {
        slug: 'condiciones-venta',
        title: 'Condiciones de Contratación del Plan PRO',
        description: 'Precio, pago, renovación automática, baja de la Suscripción y Códigos de Invitación.',
        category: 'compras',
        icon: CreditCard,
        footer: true,
    },
    {
        slug: 'reembolsos',
        title: 'Arrepentimiento y Reembolsos',
        description: 'Derecho de revocación dentro de los diez (10) días corridos, Botón de Arrepentimiento y reembolsos.',
        category: 'compras',
        icon: RotateCcw,
        footer: true,
        form: 'arrepentimiento',
    },
]

export function getLegalDoc(slug: string): LegalDoc | undefined {
    return LEGAL_DOCS.find((d) => d.slug === slug)
}

/** Categorías que tienen al menos un documento, en el orden de LEGAL_CATEGORIES. */
export function groupedLegalDocs(filter: (d: LegalDoc) => boolean = () => true) {
    return LEGAL_CATEGORIES.map((c) => ({
        ...c,
        docs: LEGAL_DOCS.filter((d) => d.category === c.id && filter(d)),
    })).filter((c) => c.docs.length > 0)
}
