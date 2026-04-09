import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval } from 'mercadopago'
import { createClient } from '@/lib/supabase-server'
import { fetchExchangeRates } from '@/lib/exchange'

// Configuración MercadoPago usando el Access Token inyectado
const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            console.error('Checkout: No user session found')
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const preApproval = new PreApproval(client)

        // Fetch dynamic pricing from DB
        let subscriptionPriceUsd = 9.99 // Default fallback
        try {
            const { data: priceSetting } = await supabase
                .from('system_settings')
                .select('value')
                .eq('key', 'SUBSCRIPTION_PRICE_USD')
                .single()

            if (priceSetting?.value) {
                subscriptionPriceUsd = parseFloat(priceSetting.value)
            }
        } catch (dbError) {
            console.error('Checkout: Failed to fetch pricing from DB, using fallback', dbError)
        }

        // Fetch exchange rates and calculate ARS amount
        let transactionAmount = 11000 // Default fallback
        try {
            const rates = await fetchExchangeRates()
            const criptoRate = rates['cripto'] || 1200 // Fallback to 1200 if API fails
            transactionAmount = Math.round(subscriptionPriceUsd * criptoRate)
            console.log(`Checkout: USD Price: ${subscriptionPriceUsd}, Cripto Rate: ${criptoRate}, Final ARS: ${transactionAmount}`)
        } catch (exError) {
            console.error('Checkout: Failed to fetch exchange rates, using fallback ARS', exError)
        }

        // Detectar URL base de forma dinámica si no está en el ENV o es localhost
        const host = req.headers.get('host')
        const protocol = host?.includes('localhost') ? 'http' : 'https'
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.includes('localhost') && host && !host.includes('localhost')
            ? `${protocol}://${host}`
            : process.env.NEXT_PUBLIC_SITE_URL || `${protocol}://${host}`

        console.log(`Checkout: Creating subscription for ${user.email} with back_url: ${siteUrl}`)

        // Creación del Plan de Débito Automático (Suscripción)
        // Optimizamos para Argentina: back_url y reason descriptivo
        const result = await preApproval.create({
            body: {
                reason: 'PRAGMA.investments PRO - Suscripción Trimestral',
                back_url: `${siteUrl}/dashboard?upgrade=success`,
                payer_email: user.email,
                external_reference: user.id,
                status: 'pending',
                auto_recurring: {
                    frequency: 3,
                    frequency_type: 'months',
                    transaction_amount: transactionAmount,
                    currency_id: 'ARS',
                    // Aseguramos que el débito automático esté configurado para empezar inmediatamente
                    start_date: new Date().toISOString(),
                    end_date: new Date(new Date().setFullYear(new Date().getFullYear() + 5)).toISOString() // 5 years plan
                }
            }
        })

        if (!result.init_point) {
            console.error('Checkout: MercadoPago failed to return init_point', result)
            throw new Error('No init_point returned from MP')
        }

        return NextResponse.json({ init_point: result.init_point })

    } catch (error: any) {
        // Log detallado para Vercel
        console.error('Checkout Error:', {
            message: error.message,
            stack: error.stack,
            cause: error.cause,
            mpResponse: error.response
        })
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
