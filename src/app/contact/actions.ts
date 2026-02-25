'use server'

import { z } from 'zod'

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
        // ---- [FUTURE EMAIL / DB IMPLEMENTATION HERE] ----
        // This is where you would call Resend, Nodemailer, or insert into Supabase:
        // await supabase.from('contact_messages').insert([data])
        // await resend.emails.send({ ... })

        // For now, we just log it successfully to the server console
        console.log('[Contact Form] Nuevo mensaje recibido:', data)
        // -------------------------------------------------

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
