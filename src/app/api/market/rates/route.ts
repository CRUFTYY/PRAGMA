import { NextResponse } from 'next/server'
import { fetchExchangeRates, fetchDolarRates } from '@/lib/exchange'

// Cache the response for 5 minutes at the CDN/browser level
export const revalidate = 300

export async function GET() {
    try {
        // fetchExchangeRates internally calls fetchDolarRates — both share LRU cache
        // so calling fetchDolarRates separately here hits the cache instantly
        const [rates, dolars] = await Promise.all([
            fetchExchangeRates(),
            fetchDolarRates()
        ])

        return NextResponse.json({ rates, dolars }, {
            headers: {
                'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60'
            }
        })
    } catch (error) {
        console.error('Error fetching global rates proxy:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
