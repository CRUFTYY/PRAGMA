'use server'

import { headers } from 'next/headers'
import { randomBytes } from 'node:crypto'
import nodemailer from 'nodemailer'
import { checkRateLimit } from '@/lib/rate-limit'
import { LEGAL_EMAIL, RESPONSE_TIME, SITE_NAME, type LegalFormType } from '@/lib/legal/registry'
import { LEGAL_FORMS } from '@/lib/legal/forms'

export type LegalFormState = {
    status: 'idle' | 'success' | 'error'
    message?: string
    caseId?: string
    errors?: Record<string, string>
    values?: Record<string, string>
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')

/** PRG-261025-7F3A: fecha + 4 hex aleatorios. */
function newCaseId() {
    const d = new Date()
    const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`
    return `PRG-${ymd}-${randomBytes(2).toString('hex').toUpperCase()}`
}

export async function submitLegalForm(_prev: LegalFormState, formData: FormData): Promise<LegalFormState> {
    const type = String(formData.get('formType') ?? '') as LegalFormType
    const config = LEGAL_FORMS[type]
    if (!config) return { status: 'error', message: 'Formulario desconocido.' }

    const values: Record<string, string> = {}
    for (const f of config.fields) values[f.name] = String(formData.get(f.name) ?? '').trim()

    // Honeypot: un humano no ve este campo. Respondemos "éxito" sin enviar nada.
    if (String(formData.get('website') ?? '')) return { status: 'success', caseId: newCaseId() }

    const errors: Record<string, string> = {}
    for (const f of config.fields) {
        const v = values[f.name]
        if (f.required && !v) errors[f.name] = f.type === 'checkbox' ? 'Necesitamos esta declaración para tramitar el reporte.' : 'Completá este campo.'
        else if (v.length > f.maxLength) errors[f.name] = `Máximo ${f.maxLength} caracteres.`
        else if (f.type === 'email' && v && !EMAIL_RE.test(v)) errors[f.name] = 'Revisá el email: parece incompleto.'
        else if (f.type === 'select' && v && !f.options?.includes(v)) errors[f.name] = 'Elegí una opción de la lista.'
    }
    if (formData.get('privacy') !== 'on') errors.privacy = 'Necesitamos que aceptes la Política de Privacidad para responderte.'
    if (Object.keys(errors).length) return { status: 'error', message: 'Revisá los campos marcados.', errors, values }

    const h = await headers()
    const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
    if (!checkRateLimit('legal-form', ip, 5, 60 * 60)) {
        return { status: 'error', message: `Recibimos varias solicitudes desde tu conexión. Esperá una hora o escribinos a ${LEGAL_EMAIL}.`, values }
    }

    const caseId = newCaseId()
    const rows = config.fields
        .filter((f) => values[f.name])
        .map((f) => [f.type === 'checkbox' ? 'Declaración de buena fe' : f.label, f.type === 'checkbox' ? 'Aceptada' : values[f.name]] as const)
    const text = [`Caso ${caseId} — ${config.title}`, '', ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n')
    const html = `<h2 style="font-family:sans-serif">${escapeHtml(config.title)} · ${caseId}</h2><table style="font-family:sans-serif;font-size:14px">${rows
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#666;vertical-align:top">${escapeHtml(k)}</td><td style="white-space:pre-wrap">${escapeHtml(v)}</td></tr>`)
        .join('')}</table>`

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        })
        // Encabezados en texto plano: se quitan saltos de línea para evitar inyección.
        const subjectName = (values.name || 'Anónimo').replace(/[\r\n]+/g, ' ')
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: LEGAL_EMAIL,
            replyTo: values.email,
            subject: `${config.subjectPrefix} ${caseId} · ${subjectName}`,
            text,
            html,
        })
        // Acuse al solicitante con el número de caso (para el arrepentimiento,
        // este código es el que exige la normativa de defensa del consumidor).
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: values.email,
            replyTo: LEGAL_EMAIL,
            subject: `Recibimos tu solicitud ${caseId} · ${SITE_NAME}`,
            text: `Hola${values.name ? ` ${values.name}` : ''}:\n\nRecibimos tu solicitud "${config.title}". Tu número de caso es ${caseId}.\n\nTe responderemos en un plazo de ${config.responseTime ?? RESPONSE_TIME}. Si necesitás agregar información, respondé este email indicando el número de caso.\n\n${SITE_NAME}\n${LEGAL_EMAIL}`,
        })
    } catch (error) {
        console.error('[legal-form] envío fallido', caseId, error instanceof Error ? error.message : error)
        return {
            status: 'error',
            message: `No pudimos enviar el formulario. Escribinos directamente a ${LEGAL_EMAIL} con el asunto "${config.subjectPrefix}".`,
            values,
        }
    }

    return { status: 'success', caseId }
}
