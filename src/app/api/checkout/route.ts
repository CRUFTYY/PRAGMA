import { NextResponse } from 'next/server'
import { MercadoPagoConfig, PreApproval } from 'mercadopago'
import { createClient } from '@/lib/supabase-server'

// Configuración MercadoPago usando el Access Token inyectado
const client = new MercadoPagoConfig({ accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '' })

export async function POST(req: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const preApproval = new PreApproval(client)

        // Creación del Plan de Débito Automático Semestral
        const result = await preApproval.create({
            body: {
                reason: 'PRAGMA PRO - Suscripción Semestral',
                auto_recurring: {
                    frequency: 6,
                    frequency_type: 'months',
                    transaction_amount: 11000,   // ~10 USD Equivalente en ARS
                    currency_id: 'ARS'
                },
                back_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard?upgrade=success`,
                payer_email: user.email,
                external_reference: user.id
            }
        })

        return NextResponse.json({ init_point: result.init_point })

    } catch (error) {
        console.error('Error creando el plan de suscripción de MP:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
