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
    console.log(`[savePriceAction] Form received price:`, price)
    if (!price) {
        console.warn(`[savePriceAction] Empty price received`)
        return { success: false, error: 'Price is required' }
    }
    const result = await _updateSystemSetting('SUBSCRIPTION_PRICE_USD', price)
    console.log(`[savePriceAction] Result:`, result)
    return result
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
    <p>Te informamos que el precio de la suscripción de PRAGMA se ha actualizado.</p>
    <p style="font-size: 24px; font-weight: bold; margin: 20px 0; color: #fff;">Nuevo Precio: \${{price}} USD</p>
    <p>Tu próxima fecha de débito será el <strong>{{date}}</strong>.</p>
    <p>Gracias por seguir confiando en nuestra tecnología.</p>
    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #666;">Equipo de PRAGMA</p>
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
                    from: `"PRAGMA" <${process.env.EMAIL_USER}>`,
                    to: user.email,
                    subject: 'Actualización de Precio - PRAGMA Premium',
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
