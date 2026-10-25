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
        description: 'Las reglas de uso de la plataforma, qué hace y qué no hace, y quién responde por qué.',
        category: 'base',
        icon: FileText,
        footer: true,
    },
    {
        slug: 'privacidad',
        title: 'Política de Privacidad',
        description: 'Qué datos tratamos, para qué, con qué proveedores y durante cuánto tiempo.',
        category: 'base',
        icon: ShieldCheck,
        footer: true,
    },
    {
        slug: 'cookies',
        title: 'Política de Cookies',
        description: 'Cada cookie y clave de almacenamiento local que usamos, y cómo cambiar tu elección.',
        category: 'base',
        icon: Cookie,
        footer: true,
    },
    {
        slug: 'aviso',
        title: 'Aviso Legal',
        description: 'Quién está detrás del sitio, propiedad intelectual y cómo pedir el retiro de contenido.',
        category: 'base',
        icon: Landmark,
        footer: true,
        form: 'reporte',
    },
    {
        slug: 'accesibilidad',
        title: 'Declaración de Accesibilidad',
        description: 'Qué nivel de accesibilidad cumplimos hoy, qué falta y cómo reportar una barrera.',
        category: 'base',
        icon: Accessibility,
        footer: false,
        form: 'general',
    },
    {
        slug: 'licencias',
        title: 'Licencias de terceros',
        description: 'Software y tipografías de terceros que usamos, con sus licencias.',
        category: 'base',
        icon: Package,
        footer: false,
    },
    {
        slug: 'derechos',
        title: 'Ejercicio de Derechos',
        description: 'Cómo acceder, corregir, exportar o suprimir tus datos personales.',
        category: 'datos',
        icon: UserCheck,
        footer: true,
        form: 'arco',
    },
    {
        slug: 'eliminar-cuenta',
        title: 'Eliminar tu cuenta',
        description: 'Los pasos para borrar tu cuenta, qué se borra y qué conservamos por ley.',
        category: 'datos',
        icon: Trash2,
        footer: false,
    },
    {
        slug: 'seguridad',
        title: 'Seguridad y Divulgación Responsable',
        description: 'Cómo protegemos el servicio y cómo reportar una vulnerabilidad.',
        category: 'datos',
        icon: ShieldHalf,
        footer: false,
        form: 'seguridad',
    },
    {
        slug: 'condiciones-venta',
        title: 'Condiciones de Contratación del Plan PRO',
        description: 'Precio, cobro, renovación automática, baja y códigos de descuento.',
        category: 'compras',
        icon: CreditCard,
        footer: true,
    },
    {
        slug: 'reembolsos',
        title: 'Arrepentimiento y Reembolsos',
        description: 'Tu derecho a revocar la compra en diez (10) días corridos y cómo pedir un reembolso.',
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
