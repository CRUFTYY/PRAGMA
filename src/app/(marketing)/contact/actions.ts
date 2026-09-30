'use server'

import { z } from 'zod'
import nodemailer from 'nodemailer'
import { headers } from 'next/headers'
import { checkRateLimit } from '@/lib/rate-limit'

// Define the schema for the contact form data
const contactSchema = z.object({
    name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }).max(60, { message: 'El nombre no puede exceder los 60 caracteres.' }),
    email: z.string().email({ message: 'Por favor, ingresá un email válido.' }).max(100, { message: 'El email no puede exceder los 100 caracteres.' }),
    subject: z.string().min(3, { message: 'El asunto debe tener al menos 3 caracteres.' }).max(120, { message: 'El asunto no puede exceder los 120 caracteres.' }),
    consent: z.literal('yes', { message: 'Debés aceptar la Política de Privacidad para enviar el mensaje.' }),
    message: z.string().min(10, { message: 'El mensaje debe tener al menos 10 caracteres.' }).max(2000, { message: 'El mensaje no puede exceder los 2000 caracteres.' }),
})

export type ContactFormState = {
    success?: boolean
    message?: string
    errors?: Record<string, string[]>
}

export async function submitContactForm(
    prevState: ContactFormState | undefined,
    formData: FormData
): Promise<ContactFormState> {
    // Anti-spam: campo trampa que las personas no ven. Si viene completo, se responde éxito sin enviar nada.
    if (formData.get('website')) {
        return { success: true, message: '¡Tu mensaje ha sido enviado con éxito! Te contactaremos pronto.' }
    }

    // Anti-spam: máximo 5 mensajes por hora por IP (en memoria; ver lib/rate-limit).
    const h = await headers()
    const ip = (h.get('x-forwarded-for') || 'unknown').split(',')[0].trim()
    if (!checkRateLimit('contact-form', ip, 5, 60 * 60)) {
        return { success: false, message: 'Enviaste demasiados mensajes. Probá de nuevo en un rato.' }
    }

    // 1. Validate form fields
    const validatedFields = contactSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
        consent: formData.get('consent'),
    })

    // 2. If validation fails, return errors
    if (!validatedFields.success) {
        return {
            success: false,
            message: 'Por favor, revisá los campos del formulario.',
            errors: validatedFields.error.flatten().fieldErrors,
        }
    }

    const data = validatedFields.data

    // Escape HTML entities to prevent injection in the email template
    const escapeHtml = (unsafe: string) => {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    const safeData = {
        name: escapeHtml(data.name),
        email: escapeHtml(data.email),
        subject: escapeHtml(data.subject),
        message: escapeHtml(data.message),
    }

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: 'help.pragma@gmail.com',
            replyTo: data.email, // safe to use original for headers
            subject: `[PRAGMA.investments Contacto] ${data.name}: ${data.subject}`, // safe to use original for plain text headers
            text: `Recibiste un nuevo mensaje de contacto desde la plataforma PRAGMA.investments.\n\nNombre: ${data.name}\nEmail: ${data.email}\nAsunto: ${data.subject}\n\nMensaje:\n${data.message}`,
            html: `
                <div style="font-family: 'Inter', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0c0c0e; border: 1px solid #27272a; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.5);">
                    <div style="background-color: #18181b; padding: 24px 32px; border-bottom: 1px solid #27272a; display: flex; align-items: center;">
                        <h2 style="margin: 0; font-size: 20px; font-weight: 600; color: #fafafa; letter-spacing: -0.5px;">PRAGMA.investments<span style="color: #52525b; margin: 0 8px;">|</span><span style="color: #3b82f6; font-weight: 500;">Soporte Técnico</span></h2>
                    </div>
                    <div style="padding: 32px;">
                        <div style="margin-bottom: 24px;">
                            <p style="margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #a1a1aa; font-weight: 600;">Detalles del Contacto</p>
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="padding: 6px 0; color: #a1a1aa; font-size: 14px; width: 60px;">Nombre:</td>
                                    <td style="padding: 6px 0; color: #fafafa; font-size: 14px; font-weight: 500;">${safeData.name}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #a1a1aa; font-size: 14px;">Email:</td>
                                    <td style="padding: 6px 0; color: #60a5fa; font-size: 14px; font-weight: 500;"><a href="mailto:${safeData.email}" style="color: #60a5fa; text-decoration: none;">${safeData.email}</a></td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #a1a1aa; font-size: 14px;">Asunto:</td>
                                    <td style="padding: 6px 0; color: #fafafa; font-size: 14px; font-weight: 500;">${safeData.subject}</td>
                                </tr>
                            </table>
                        </div>
                        
                        <div style="background-color: #18181b; border: 1px solid #27272a; border-radius: 8px; padding: 20px;">
                            <p style="margin: 0 0 12px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #a1a1aa; font-weight: 600;">Mensaje</p>
                            <p style="margin: 0; color: #e4e4e7; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${safeData.message}</p>
                        </div>
                    </div>
                    <div style="background-color: #09090b; padding: 16px 32px; border-top: 1px solid #27272a; text-align: center;">
                        <p style="margin: 0; color: #71717a; font-size: 12px;">Enviado desde el formulario de contacto de PRAGMA.investments.</p>
                    </div>
                </div>
            `,
        }

        await transporter.sendMail(mailOptions)
        console.log('[Contact Form] Email exitosamente enviado vía Nodemailer a help.pragma@gmail.com')

        return {
            success: true,
            message: '¡Tu mensaje ha sido enviado con éxito! Te contactaremos pronto.',
        }
    } catch (error) {
        console.error('[Contact Form] Error procesando el mensaje:', error)
        return {
            success: false,
            message: 'Hubo un error al enviar tu mensaje. Por favor, intentá de nuevo más tarde.',
        }
    }
}
