import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval } from 'mercadopago'
import { createClient } from '@/lib/supabase-server'
import { fetchExchangeRates } from '@/lib/exchange'
import { checkRateLimit } from '@/lib/rate-limit'
import { getPublicPricingSettings } from '@/lib/pricing'
import { validateInvitationCode, applyInvitationCodeToUser } from '@/lib/invitations'
import prisma from '@/lib/prisma'
import { recordLegalAcceptance } from '@/lib/legal-acceptance'

const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        // SEC-007: Rate limit checkout creation (5 per minute per user)
        if (!checkRateLimit('checkout', user.id, 5, 60)) {
            return new NextResponse('Too Many Requests', { status: 429 })
        }

        const body = await req.json().catch(() => ({}))
        if (body?.termsAccepted !== true) {
            return new NextResponse('Debés aceptar los Términos y la Política de Reembolsos para continuar.', { status: 400 })
        }
        await recordLegalAcceptance(user.id, ['terms', 'refunds'], 'checkout')
        const period: 'monthly' | 'quarterly' = body?.period === 'quarterly' ? 'quarterly' : 'monthly'

        // Obtener código de invitación prioritariamente de la base de datos
        const profile = await prisma.profiles.findUnique({
            where: { id: user.id },
            select: { referred_by_code: true }
        })
        const dbInvitationCode = profile?.referred_by_code?.toUpperCase() || null
        const invitationCode = dbInvitationCode || body?.invitationCode?.toUpperCase() || null

        // Obtener precios desde la DB
        const { priceMonthlyUsd, priceQuarterlyUsd } = await getPublicPricingSettings()

        let priceUsd = period === 'quarterly' ? priceQuarterlyUsd : priceMonthlyUsd
        const frequency = period === 'quarterly' ? 3 : 1
        const reasonPeriod = period === 'quarterly' ? 'Trimestral' : 'Mensual'

        // Validar y aplicar código de invitación
        let discountAppliedPct = 0
        if (invitationCode) {
          const validation = await validateInvitationCode(invitationCode)
          if (validation.valid) {
            discountAppliedPct = validation.discountPct
            priceUsd = priceUsd * (1 - discountAppliedPct / 100)
            console.log(`Checkout: Invitation code ${invitationCode} applied - ${discountAppliedPct}% discount`)
          }
        }

        // Convertir a ARS usando dólar cripto
        let transactionAmount = Math.round(priceUsd * 1300) // fallback
        try {
            const rates = await fetchExchangeRates()
            const criptoRate = rates['cripto'] || 1300
            transactionAmount = Math.round(priceUsd * criptoRate)
            console.log(`Checkout: USD ${priceUsd} × ${criptoRate} = ARS ${transactionAmount} (${period})`)
        } catch (exError) {
            console.error('Checkout: Failed to fetch exchange rates, using fallback ARS', exError)
        }

        const host = req.headers.get('host')
        const protocol = host?.includes('localhost') ? 'http' : 'https'
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.includes('localhost') && host && !host.includes('localhost')
            ? `${protocol}://${host}`
            : process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`

        const preApproval = new PreApproval(client)
        const result = await preApproval.create({
            body: {
                reason: `PRAGMA.investments PRO - Suscripción ${reasonPeriod}`,
                back_url: `${siteUrl}/dashboard?upgrade=success`,
                payer_email: user.email,
                external_reference: user.id,
                status: 'pending',
                auto_recurring: {
                    frequency,
                    frequency_type: 'months',
                    transaction_amount: transactionAmount,
                    currency_id: 'ARS',
                    start_date: new Date().toISOString(),
                    end_date: new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString()
                }
            }
        })

        if (!result.init_point) {
            throw new Error('No init_point returned from MP')
        }

        // Registrar uso del código de invitación si fue válido
        if (invitationCode && discountAppliedPct > 0) {
          await applyInvitationCodeToUser(user.id, invitationCode, priceMonthlyUsd)
            .catch(err => console.error('Failed to apply invitation code to user:', err))
        }

        return NextResponse.json({ init_point: result.init_point, discountApplied: discountAppliedPct > 0 })

    } catch (error: any) {
        console.error('Checkout Error:', { message: error.message, stack: error.stack, mpResponse: error.response })
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
