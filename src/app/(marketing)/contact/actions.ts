'use server'

import { z } from 'zod'
import nodemailer from 'nodemailer'

// Define the schema for the contact form data
const contactSchema = z.object({
    name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres.' }),
    email: z.string().email({ message: 'Por favor, ingresá un email válido.' }),
    subject: z.string().min(3, { message: 'El asunto debe tener al menos 3 caracteres.' }),
    message: z.string().min(10, { message: 'El mensaje debe tener al menos 10 caracteres.' }),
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
    // 1. Validate form fields
    const validatedFields = contactSchema.safeParse({
        name: formData.get('name'),
        email: formData.get('email'),
        subject: formData.get('subject'),
        message: formData.get('message'),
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

    // 3. Simulate a network/API delay (Simulating an email being sent)
    await new Promise((resolve) => setTimeout(resolve, 1500))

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
            replyTo: data.email,
            subject: `[PRAGMA Contacto] ${data.subject}`,
            text: `Recibiste un nuevo mensaje de contacto desde la plataforma PRAGMA.\n\nNombre: ${data.name}\nEmail: ${data.email}\nAsunto: ${data.subject}\n\nMensaje:\n${data.message}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; background: #050505; color: #fff; border: 1px solid #333; border-radius: 8px;">
                    <h2 style="color: #60a5fa; margin-top: 0;">Nuevo Mensaje - PRAGMA</h2>
                    <p><strong>De:</strong> ${data.name} &lt;${data.email}&gt;</p>
                    <p><strong>Asunto:</strong> ${data.subject}</p>
                    <hr style="border-color: #333; my: 20px;" />
                    <p style="white-space: pre-wrap; color: #cbd5e1; line-height: 1.6;">${data.message}</p>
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
