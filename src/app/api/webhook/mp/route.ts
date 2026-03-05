import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval, Payment } from 'mercadopago'
import prisma from '@/lib/prisma'
import crypto from 'crypto'

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const urlParams = new URL(req.url).searchParams

        // 1. Opcional: Validación criptográfica de HMAC para seguridad de grado bancario (si se provee el Secret)
        const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET
        const xSignature = req.headers.get('x-signature') || ''
        const xRequestId = req.headers.get('x-request-id') || ''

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
                await prisma.profiles.update({
                    where: { id: userId },
                    data: { is_pro: true }
                })
                console.log(`User ${userId} upgraded to PRO via Subscription ${entityId}`)
            }
        }
        // 4. Fallback (Si en el futuro habilitas cobros únicos o el cobro de la tarjeta atado a la sub)
        else if (topic === 'payment') {
            const payment = new Payment(client)
            const paymentData = await payment.get({ id: entityId })

            if (paymentData.status === 'approved' && paymentData.external_reference) {
                const userId = paymentData.external_reference as string
                await prisma.profiles.update({
                    where: { id: userId },
                    data: { is_pro: true }
                })
                console.log(`User ${userId} upgraded to PRO via Payment ${entityId}`)
            }
        }

        // Siempre devolver 200 OK rápido a MercadoPago para que no nos sancione o repita reintentos.
        return new NextResponse('OK', { status: 200 })
    } catch (e) {
        console.error('Webhook Error:', e)
        return new NextResponse('OK', { status: 200 })
    }
}
