'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import nodemailer from 'nodemailer'
import { ensureAdmin } from './queries'

// Internal logic function
async function _toggleUserPro(userId: string, isPro: boolean) {
    console.log(`[ToggleUserPro] Start: userId=${userId}, isPro=${isPro}`)
    try {
        await ensureAdmin()
        console.log(`[ToggleUserPro] Admin verified`)

        await prisma.profiles.update({
            where: { id: userId },
            data: { is_pro: isPro }
        })
        console.log(`[ToggleUserPro] DB updated successfully`)

        revalidatePath('/admin/users')
        console.log(`[ToggleUserPro] Path revalidated`)
        return { success: true }
    } catch (error: any) {
        console.error(`[ToggleUserPro] Error:`, error.message)
        return { success: false, error: error.message || 'Failed to update user' }
    }
}

// Actual Server Action for Users Page
export async function toggleUserProAction(userId: string, currentIsPro: boolean, formData: FormData) {
    console.log(`[toggleUserProAction] Triggered for ${userId}`)
    await _toggleUserPro(userId, !currentIsPro)
}

// Internal logic for system settings
async function _updateSystemSetting(key: string, value: string) {
    console.log(`[UpdateSetting] Start: key=${key}, value=${value}`)
    try {
        await ensureAdmin()
        console.log(`[UpdateSetting] Admin verified`)

        const result = await prisma.system_settings.upsert({
            where: { key },
            update: { value, updated_at: new Date() },
            create: { key, value }
        })
        console.log(`[UpdateSetting] DB upsert success:`, result.key, "Value:", result.value)

        if (key === 'SUBSCRIPTION_PRICE_USD') {
            console.log(`[UpdateSetting] Triggering broadcast for price update`)
            broadcastPriceUpdate(value).catch(err => {
                console.error("[UpdateSetting] Broadcast error:", err)
            })
        }

        revalidatePath('/admin/pricing')
        console.log(`[UpdateSetting] Path revalidated`)
        return { success: true }
    } catch (error: any) {
        console.error(`[UpdateSetting] Error updating ${key}:`, error.message)
        return { success: false, error: error.message || 'Unknown error' }
    }
}

// Exported actions for useActionState
export async function savePriceAction(prevState: any, formData: FormData) {
    const price = formData.get('price') as string
    const quarterlyDiscount = formData.get('quarterlyDiscount') as string
    console.log(`[savePriceAction] Form received price:`, price, 'discount:', quarterlyDiscount)
    if (!price) {
        return { success: false, error: 'El precio mensual es requerido' }
    }
    const priceNum = parseFloat(price)
    const discountNum = parseFloat(quarterlyDiscount || '0')
    if (isNaN(priceNum) || priceNum <= 0) {
        return { success: false, error: 'El precio debe ser un número positivo' }
    }
    if (isNaN(discountNum) || discountNum < 0 || discountNum >= 100) {
        return { success: false, error: 'El descuento debe estar entre 0 y 99' }
    }

    const [r1, r2] = await Promise.all([
        _updateSystemSetting('SUBSCRIPTION_PRICE_MONTHLY_USD', price),
        _updateSystemSetting('SUBSCRIPTION_QUARTERLY_DISCOUNT_PCT', String(discountNum)),
    ])

    if (!r1.success) return r1
    if (!r2.success) return r2

    // Send price change emails to all active PRO users (fire-and-forget)
    try {
        const { sendPriceChangeEmail } = await import('@/lib/email-alert')
        const proUsers = await prisma.profiles.findMany({
            where: {
                is_pro: true,
                email: { not: null },
                OR: [
                    { pro_expires_at: null },
                    { pro_expires_at: { gt: new Date() } }
                ]
            },
            select: { email: true, full_name: true }
        })

        console.log(`[savePriceAction] Sending price change emails to ${proUsers.length} users`)

        // Fire-and-forget emails
        for (const user of proUsers) {
            if (user.email) {
                sendPriceChangeEmail(
                    user.email,
                    user.full_name || 'Inversor',
                    priceNum,
                    undefined,
                    discountNum
                ).catch(err => console.error('[savePriceAction] Failed to send email:', err))
            }
        }
    } catch (err) {
        console.error('[savePriceAction] Error sending emails:', err)
        // Don't fail the price update if email fails
    }

    return { success: true }
}

export async function saveTemplateAction(content: string) {
    console.log(`[saveTemplateAction] Received content update`)
    return _updateSystemSetting('EMAIL_TEMPLATE_PRICE_UPDATE', content)
}

// This wrapper is for the TemplateEditor which expects a direct call
export async function updateSystemSetting(key: string, value: string) {
    return _updateSystemSetting(key, value)
}

const DEFAULT_TEMPLATE = `
<div style="font-family: sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f;">
    <h1 style="color: #6366f1;">Hola {{name}}!</h1>
    <p>Te informamos que el precio de la suscripción de PRAGMA.investments se ha actualizado.</p>
    <p style="font-size: 24px; font-weight: bold; margin: 20px 0; color: #fff;">Nuevo Precio: \${{price}} USD</p>
    <p>Tu próxima fecha de débito será el <strong>{{date}}</strong>.</p>
    <p>Gracias por seguir confiando en nuestra tecnología.</p>
    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #666;">Equipo de PRAGMA.investments</p>
</div>
`

async function broadcastPriceUpdate(newPrice: string) {
    try {
        console.log(`[Broadcast] Starting broadcast to PRO users`)
        const proUsers = await prisma.profiles.findMany({
            where: { is_pro: true }
        })
        console.log(`[Broadcast] Found ${proUsers.length} PRO users to notify`)

        if (proUsers.length === 0) return

        const templateSetting = await prisma.system_settings.findUnique({
            where: { key: 'EMAIL_TEMPLATE_PRICE_UPDATE' }
        })

        const template = templateSetting?.value || DEFAULT_TEMPLATE

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        const nextBillingDate = new Date()
        nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
        const formattedDate = nextBillingDate.toLocaleDateString('es-AR')

        for (const user of proUsers) {
            if (!user.email) continue

            const html = template
                .replace(/{{name}}/g, user.full_name || 'Trader')
                .replace(/{{price}}/g, newPrice)
                .replace(/{{date}}/g, formattedDate)

            try {
                await transporter.sendMail({
                    from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
                    to: user.email,
                    subject: 'Actualización de Precio - PRAGMA.investments Premium',
                    html
                })
                console.log(`[Broadcast] Success sending to ${user.email}`)
            } catch (e: any) {
                console.error(`[Broadcast] Error for ${user.email}:`, e.message)
            }
        }
    } catch (error: any) {
        console.error("[Broadcast] CRITICAL ERROR:", error.message)
    }
}

export async function sendWelcomeEmail(userId: string, email: string, name: string) {
    console.log(`[WelcomeEmail] Preparing to send to ${email}`)
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        const html = `
<div style="font-family: sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f; max-width: 600px; margin: 0 auto;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">¡BIENVENIDO A <span style="font-size: 26px;">PRAGMA.investments</span> PRO!</h1>
        <div style="color: #6366f1; font-size: 12px; font-weight: bold; margin-top: 5px; letter-spacing: 2px;">GOVERNANCE & INTELLIGENCE</div>
    </div>
    
    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Hola <strong>${name}</strong>,</p>
    
    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Es un placer darte la bienvenida a nuestra comunidad exclusiva de inversores premium. Tu suscripción PRO ya está activa y tienes acceso total a todas nuestras herramientas avanzadas.</p>
    
    <div style="background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.2); padding: 20px; border-radius: 12px; margin: 25px 0;">
        <h3 style="color: #fff; margin-top: 0;">Lo que desbloqueaste:</h3>
        <ul style="color: #a1a1aa; padding-left: 20px; margin-bottom: 0;">
            <li style="margin-bottom: 8px;">Alertas de precio ilimitadas y en tiempo real.</li>
            <li style="margin-bottom: 8px;">Simulaciones de portafolio sin restricciones.</li>
            <li style="margin-bottom: 8px;">Telemetría de activos institucionales (CEDEARs).</li>
            <li>Dashboard avanzado con métricas extendidas de Finnhub.</li>
        </ul>
    </div>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Ya puedes empezar a gestionar tu capital con inteligencia narrativa sistémica.</p>
    
    <div style="text-align: center; margin: 35px 0;">
        <a href="https://pragma.investments/dashboard" style="background: #6366f1; color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: bold; display: inline-block;">IR AL DASHBOARD</a>
    </div>

    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #52525b; text-align: center;">Estás recibiendo este correo porque te has suscrito a PRAGMA.investments PRO.<br/>© 2026 PRAGMA.investments.</p>
</div>
        `

        await transporter.sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: '¡Bienvenido a PRAGMA.investments PRO! 🚀 Tu acceso premium está listo',
            html
        })
        console.log(`[WelcomeEmail] Success sending to ${email}`)
        return { success: true }
    } catch (e: any) {
        console.error(`[WelcomeEmail] Error for ${email}:`, e.message)
        return { success: false, error: e.message }
    }
}
