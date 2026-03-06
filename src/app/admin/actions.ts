'use server'

import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import nodemailer from 'nodemailer'
import { ensureAdmin } from './queries'

export async function toggleUserPro(userId: string, isPro: boolean) {
    try {
        await ensureAdmin()

        await prisma.profiles.update({
            where: { id: userId },
            data: { is_pro: isPro }
        })

        revalidatePath('/admin/users')
    } catch (error) {
        console.error(`Error toggling PRO for user ${userId}:`, error)
        throw new Error('Failed to toggle PRO status')
    }
}

export async function toggleUserProAction(userId: string, currentIsPro: boolean) {
    await toggleUserPro(userId, !currentIsPro)
}

export async function updateSystemSetting(key: string, value: string) {
    try {
        await ensureAdmin()

        await prisma.system_settings.upsert({
            where: { key },
            update: { value, updated_at: new Date() },
            create: { key, value }
        })

        if (key === 'SUBSCRIPTION_PRICE_USD') {
            // We don't await this to avoid blocking the main action if email is slow/failing
            broadcastPriceUpdate(value).catch(err => {
                console.error("Delayed broadcast error:", err)
            })
        }

        revalidatePath('/admin/pricing')
    } catch (error) {
        console.error(`Error updating system setting ${key}:`, error)
        throw new Error('Failed to update setting')
    }
}

// Named actions for forms to avoid inline 'use server' issues in production
export async function savePriceAction(formData: FormData) {
    const price = formData.get('price') as string
    if (!price) return
    await updateSystemSetting('SUBSCRIPTION_PRICE_USD', price)
}

export async function saveTemplateAction(content: string) {
    await updateSystemSetting('EMAIL_TEMPLATE_PRICE_UPDATE', content)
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
        const proUsers = await prisma.profiles.findMany({
            where: { is_pro: true }
        })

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
                console.log(`Email sent to ${user.email}`)
            } catch (e) {
                console.error(`Failed to send email to ${user.email}:`, e)
            }
        }
        console.log(`Broadcasted customized price update of $${newPrice} to ${proUsers.length} users.`)
    } catch (error) {
        console.error("Critical error in broadcastPriceUpdate:", error)
    }
}
