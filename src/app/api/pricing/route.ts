import { NextResponse } from 'next/server'
import { getPublicPricingSettings } from '@/lib/pricing'

export async function GET() {
    try {
        const pricing = await getPublicPricingSettings()
        // Cache corto en CDN: solo para mostrar precios. El checkout lee la base directamente, siempre fresco.
        return NextResponse.json(pricing, {
            headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
        })
    } catch (error) {
        console.error('Pricing API error:', error)
        return NextResponse.json({ priceMonthlyUsd: 12, priceQuarterlyUsd: 28.80, quarterlyDiscountPct: 20 })
    }
}
