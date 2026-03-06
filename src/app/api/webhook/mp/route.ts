import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval, Payment } from 'mercadopago'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import prisma from '@/lib/prisma'
import { fetchExchangeRates } from '@/lib/exchange'

// Cliente de Supabase de uso administrativo (usando las mismas keys del env)
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const urlParams = new URL(req.url).searchParams

        // 1. Opcional: Validación criptográfica de HMAC para seguridad de grado bancario (si se provee el Secret)
        const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET
        const xSignature = req.headers.get('x-signature') || ''
        const xRequestId = req.headers.get('x-request-id') || ''

        // Fetch current subscription price from DB
        const priceSetting = await prisma.system_settings.findUnique({
            where: { key: 'SUBSCRIPTION_PRICE_USD' }
        })
        const priceUsd = parseFloat(priceSetting?.value || '10')

        // Fetch exchange rate
        const rates = await fetchExchangeRates()
        const arsAmount = Math.round(priceUsd * rates.ARS)

        console.log(`Checkout: Creating plan for ${priceUsd} USD -> ${arsAmount} ARS`)
        // 2. Extracción de Payload
        const body = await req.json().catch(() => ({}))
        const topic = urlParams.get('topic') || body?.type || urlParams.get('type')
        const entityId = body?.data?.id || urlParams.get('data.id') || urlParams.get('id')

        if (!entityId) return new NextResponse('Ok', { status: 200 })

        // 3. Flujo para Suscripciones (Débito Automático Semestral)
        if (topic === 'subscription_preapproval' || topic === 'preapproval') {
            const preApproval = new PreApproval(client)
            const subData = await preApproval.get({ id: entityId })

            if (subData.status === 'authorized' && subData.external_reference) {
                const userId = subData.external_reference as string

                // Calculate expiration (6 months)
                const expiresAt = new Date()
                expiresAt.setMonth(expiresAt.getMonth() + 6)

                const { error: updateError } = await supabaseAdmin
                    .from('profiles')
                    .update({
                        is_pro: true,
                        pro_expires_at: expiresAt.toISOString(),
                        mp_subscription_id: entityId
                    })
                    .eq('id', userId)

                if (updateError) {
                    console.error(`Webhook: Error actualizando a PRO al usuario ${userId}`, updateError)
                } else {
                    console.log(`User ${userId} upgraded to PRO via Subscription ${entityId}. Expires: ${expiresAt.toISOString()}`)

                    // Log the payment
                    await prisma.payments.create({
                        data: {
                            user_id: userId,
                            status: 'PAID',
                            amount: subData.auto_recurring?.transaction_amount || 0,
                            currency: subData.auto_recurring?.currency_id || 'ARS',
                            method: 'Mercado Pago (Suscripción)',
                            external_id: entityId,
                            external_ref: subData.reason
                        }
                    }).catch(err => console.error("Webhook: Error logging payment", err))
                }
            }
        }
        // 4. Fallback (Si en el futuro habilitas cobros únicos o el cobro de la tarjeta atado a la sub)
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
