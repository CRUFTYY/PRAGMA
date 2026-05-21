import { NextResponse } from 'next/server'
import { getPublicPricingSettings } from '@/lib/pricing'

export async function GET() {
    try {
        const pricing = await getPublicPricingSettings()
        return NextResponse.json(pricing)
    } catch (error) {
        console.error('Pricing API error:', error)
        return NextResponse.json({ priceMonthlyUsd: 12, priceQuarterlyUsd: 28.80, quarterlyDiscountPct: 20 })
    }
}
