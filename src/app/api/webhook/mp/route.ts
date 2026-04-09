import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval, Payment } from 'mercadopago'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { fetchExchangeRates } from '@/lib/exchange'
import { sendWelcomeEmail } from '@/app/admin/actions'
import { revalidatePath } from 'next/cache'

// Cliente de Supabase de uso administrativo (usando las mismas keys del env)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const urlParams = new URL(req.url).searchParams

        // 1. Validación criptográfica de HMAC para seguridad de grado bancario
        const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET
        const xSignature = req.headers.get('x-signature') || ''
        const xRequestId = req.headers.get('x-request-id') || ''

        // Parsear x-signature (ej: ts=1234567,v1=sha256sum)
        const parts = xSignature.split(',')
        let ts = ''
        let v1 = ''
        parts.forEach(part => {
            const [key, value] = part.split('=')
            if (key === 'ts') ts = value
            if (key === 'v1') v1 = value
        })

        const body = await req.json().catch(() => ({}))
        const topic = urlParams.get('topic') || body?.type || urlParams.get('type')
        const entityId = body?.data?.id || urlParams.get('data.id') || urlParams.get('id')

        // Validar firma si el secreto está configurado
        if (secret && xSignature && entityId) {
            const manifest = `id:${entityId};request-id:${xRequestId};ts:${ts};`
            const hmac = crypto.createHmac('sha256', secret)
            hmac.update(manifest)
            const checkHmac = hmac.digest('hex')

            if (checkHmac !== v1) {
                console.error('[Webhooks MP] Firma inválida detectada. Acceso denegado.')
                return new NextResponse('Invalid signature', { status: 401 })
            }
            console.log(`[Webhooks MP] Firma validada correctamente para recurso ${entityId}`)
        }

        // (No recalculamos ARS aquí — el monto real viene de MP)
        // 2. Extracción de Payload moved up to validation
        if (!entityId) return new NextResponse('Ok', { status: 200 })

        // 3. Flujo para Suscripciones (Autorización inicial o Cobro recurrente)
        if (topic === 'subscription_preapproval' || topic === 'preapproval' || topic === 'subscription_authorized_payment') {
            let subId = entityId
            let userId = ''
            let amount = 0
            let reason = 'PRAGMA.investments PRO'
            let subscriptionFrequencyMonths = 3 // fallback

            const preApprovalApi = new PreApproval(client)

            if (topic === 'subscription_authorized_payment') {
                // Cobro recurrente — obtener datos del authorized_payment
                const response = await fetch(`https://api.mercadopago.com/preapproval/authorized_payments/${entityId}`, {
                    headers: { 'Authorization': `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` }
                })
                const authPayment = await response.json()
                subId = authPayment.preapproval_id
                userId = authPayment.external_reference
                amount = authPayment.transaction_amount
                reason = authPayment.reason || reason

                // Buscar la frecuencia real de la suscripción
                try {
                    const subDetails = await preApprovalApi.get({ id: subId })
                    if (subDetails.auto_recurring?.frequency_type === 'months') {
                        subscriptionFrequencyMonths = subDetails.auto_recurring.frequency ?? 3
                    }
                } catch (e) {
                    console.warn('Webhook: No se pudo obtener frecuencia de PreApproval, usando fallback 3m', e)
                }
            } else {
                // Alta / cambio de suscripción
                const subData = await preApprovalApi.get({ id: entityId })
                userId = subData.external_reference as string
                amount = subData.auto_recurring?.transaction_amount || 0
                reason = subData.reason || reason

                if (subData.auto_recurring?.frequency_type === 'months') {
                    subscriptionFrequencyMonths = subData.auto_recurring.frequency ?? 3
                }

                // Si la suscripción no está autorizada, no activamos PRO
                if (subData.status !== 'authorized') {
                    console.log(`Webhook: Suscripción ${entityId} estado: ${subData.status}. No se activa PRO.`)
                    return new NextResponse('Ok', { status: 200 })
                }
            }

            if (userId) {
                const existingPayment = await prisma.payments.findFirst({
                    where: { external_id: entityId }
                })

                if (!existingPayment) {
                    // Duración exacta según la frecuencia configurada en MP
                    const expiresAt = new Date()
                    expiresAt.setMonth(expiresAt.getMonth() + subscriptionFrequencyMonths)
                    console.log(`Webhook: PRO expires +${subscriptionFrequencyMonths}m → ${expiresAt.toISOString()}`)

                    const { error: updateError } = await supabaseAdmin
                        .from('profiles')
                        .update({
                            is_pro: true,
                            pro_expires_at: expiresAt.toISOString(),
                            mp_subscription_id: subId
                        })
                        .eq('id', userId)

                    if (updateError) {
                        console.error(`Webhook: Error actualizando a PRO al usuario ${userId}`, updateError)
                    } else {
                        console.log(`User ${userId} upgraded/renewed to PRO via ${topic} ${entityId}.`)

                        // Log the payment
                        await prisma.payments.create({
                            data: {
                                user_id: userId,
                                status: 'PAID',
                                amount: amount,
                                currency: 'ARS',
                                method: 'Mercado Pago (Suscripción)',
                                external_id: entityId,
                                external_ref: reason
                            }
                        }).catch(err => console.error("Webhook: Error logging payment", err))

                        // Send welcome email if authorized
                        if (topic === 'subscription_preapproval' || topic === 'preapproval') {
                            const user = await prisma.profiles.findUnique({ where: { id: userId } })
                            if (user?.email) {
                                await sendWelcomeEmail(userId, user.email, user.full_name || 'Trader')
                            }
                        }

                        // Revalidate admin pages for "real-time" experience
                        revalidatePath('/admin/payments')
                        revalidatePath('/admin/users')
                    }
                }
            }
        }
        // 4. Cobros Únicos (Checkout Pro/API)
        else if (topic === 'payment') {
            const payment = new Payment(client)
            const paymentData = await payment.get({ id: entityId })

            if (paymentData.status === 'approved' && paymentData.external_reference) {
                const userId = paymentData.external_reference as string
                const { error: updateError } = await supabaseAdmin
                    .from('profiles')
                    .update({ is_pro: true })
                    .eq('id', userId)

                if (updateError) {
                    console.error(`Webhook: Error actualizando a PRO al usuario ${userId} (pago único)`, updateError)
                } else {
                    console.log(`User ${userId} upgraded to PRO via Payment ${entityId}`)

                    // Log the payment
                    await prisma.payments.create({
                        data: {
                            user_id: userId,
                            status: 'PAID',
                            amount: paymentData.transaction_amount || 0,
                            currency: paymentData.currency_id || 'ARS',
                            method: `Mercado Pago (${paymentData.payment_method_id})`,
                            external_id: entityId,
                            external_ref: paymentData.description
                        }
                    }).catch(err => console.error("Webhook: Error logging payment", err))

                    // Send welcome email
                    const user = await prisma.profiles.findUnique({ where: { id: userId } })
                    if (user?.email) {
                        await sendWelcomeEmail(userId, user.email, user.full_name || 'Trader')
                    }

                    // Revalidate admin pages
                    revalidatePath('/admin/payments')
                    revalidatePath('/admin/users')
                }
            }
        }

        // Siempre devolver 200 OK rápido a MercadoPago para que no nos sancione o repita reintentos.
        return new NextResponse('OK', { status: 200 })
    } catch (e) {
        console.error('Webhook Error:', e)
        return new NextResponse('OK', { status: 200 })
    }
}

export async function GET() {
    return new NextResponse('PRAGMA.investments MP Webhook Endpoint is Active', { status: 200 })
}
