import type { LegalFormType } from './registry'

// Configuración de cada formulario legal. La comparten el ContactForm (cliente)
// y la Server Action (servidor), así los asuntos y los campos no se desincronizan.

export interface LegalFormField {
    name: string
    label: string
    type: 'text' | 'email' | 'textarea' | 'select' | 'checkbox'
    required: boolean
    placeholder?: string
    hint?: string
    options?: string[]
    maxLength: number
}

export interface LegalFormConfig {
    title: string
    intro: string
    subjectPrefix: string
    submitLabel: string
    /** Plazo de respuesta si difiere del general (RESPONSE_TIME). */
    responseTime?: string
    fields: LegalFormField[]
}

const nameField: LegalFormField = { name: 'name', label: 'Nombre y apellido', type: 'text', required: true, maxLength: 80, placeholder: 'Como figura en tu cuenta' }
const emailField: LegalFormField = { name: 'email', label: 'Email', type: 'email', required: true, maxLength: 120, placeholder: 'tu@email.com', hint: 'Si tenés cuenta, usá el email con el que entrás: así verificamos que sos vos.' }

export const LEGAL_FORMS: Record<LegalFormType, LegalFormConfig> = {
    arco: {
        title: 'Ejercer un derecho sobre tus datos',
        intro: 'Antes de escribir, probá lo que ya podés hacer solo desde Configuración: exportar tus datos, corregir tu perfil o eliminar tu cuenta.',
        subjectPrefix: '[ARCO]',
        submitLabel: 'Enviar solicitud',
        responseTime: 'diez (10) días corridos si pedís acceso, y cinco (5) días hábiles si pedís rectificar o suprimir datos',
        fields: [
            nameField,
            emailField,
            {
                name: 'right', label: 'Qué querés hacer', type: 'select', required: true, maxLength: 60,
                options: ['Acceder a mis datos', 'Rectificar datos', 'Suprimir mis datos', 'Oponerme a un tratamiento', 'Retirar un consentimiento', 'Otra consulta sobre mis datos'],
            },
            { name: 'message', label: 'Detalle', type: 'textarea', required: true, maxLength: 3000, placeholder: 'Qué datos, y qué cambio o información necesitás.' },
        ],
    },
    arrepentimiento: {
        title: 'Botón de arrepentimiento',
        intro: 'Usalo para revocar la contratación del Plan PRO dentro de los diez (10) días corridos desde el pago. Te enviamos un código de trámite por email al instante.',
        subjectPrefix: '[ARREPENTIMIENTO]',
        submitLabel: 'Revocar la contratación',
        fields: [
            nameField,
            emailField,
            { name: 'paymentDate', label: 'Fecha aproximada del pago', type: 'text', required: true, maxLength: 40, placeholder: 'Ej.: 20/10/2026' },
            { name: 'paymentRef', label: 'Número de operación de Mercado Pago', type: 'text', required: false, maxLength: 60, hint: 'Lo encontrás en el comprobante de Mercado Pago.' },
            { name: 'message', label: 'Comentario', type: 'textarea', required: false, maxLength: 2000, placeholder: 'No hace falta explicar el motivo.' },
        ],
    },
    reporte: {
        title: 'Reportar contenido o pedir su retiro',
        intro: 'Para artículos de terceros que mostramos en el lector de noticias, contenido que infringe tus derechos, o información errónea o ilícita.',
        subjectPrefix: '[REPORTE]',
        submitLabel: 'Enviar reporte',
        fields: [
            nameField,
            emailField,
            {
                name: 'category', label: 'Tipo de reporte', type: 'select', required: true, maxLength: 60,
                options: ['Infracción de derechos de autor o marca', 'Contenido ilícito', 'Información falsa o engañosa', 'Datos personales míos publicados', 'Otro'],
            },
            { name: 'url', label: 'Dirección (URL) del contenido', type: 'text', required: true, maxLength: 500, placeholder: 'https://pragma.investments/…' },
            { name: 'message', label: 'Descripción', type: 'textarea', required: true, maxLength: 3000, placeholder: 'Qué es el contenido, por qué lo reportás y, si sos titular de derechos, qué obra o marca se infringe.' },
            { name: 'declaration', label: 'Declaro de buena fe que la información de este reporte es exacta y que soy el titular de los derechos o estoy autorizado a actuar en su nombre (si corresponde).', type: 'checkbox', required: true, maxLength: 3 },
        ],
    },
    seguridad: {
        title: 'Reportar una vulnerabilidad',
        intro: 'Describí el problema con los pasos para reproducirlo. No incluyas datos de otros usuarios ni los publiques hasta que lo hayamos corregido.',
        subjectPrefix: '[SEGURIDAD]',
        submitLabel: 'Enviar reporte',
        fields: [
            { ...nameField, label: 'Nombre o alias', required: false, placeholder: '' },
            emailField,
            { name: 'url', label: 'URL o componente afectado', type: 'text', required: true, maxLength: 500 },
            { name: 'message', label: 'Descripción y pasos para reproducir', type: 'textarea', required: true, maxLength: 5000, placeholder: 'Impacto, pasos, y lo que esperabas frente a lo que pasó.' },
        ],
    },
    general: {
        title: 'Escribinos',
        intro: 'Para consultas sobre este documento o para reportar una barrera de accesibilidad.',
        subjectPrefix: '[CONTACTO]',
        submitLabel: 'Enviar mensaje',
        fields: [
            nameField,
            emailField,
            { name: 'message', label: 'Mensaje', type: 'textarea', required: true, maxLength: 3000, placeholder: 'Contanos qué pasó, en qué página y con qué dispositivo o tecnología de apoyo.' },
        ],
    },
}
