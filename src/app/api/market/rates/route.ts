import { NextResponse } from 'next/server'
import { fetchExchangeRates, fetchDolarRates } from '@/lib/exchange'

export async function GET(req: Request) {
    try {
        const [rates, dolars] = await Promise.all([
            fetchExchangeRates(),
            fetchDolarRates()
        ])

        return NextResponse.json({ rates, dolars })
    } catch (error) {
        console.error('Error fetching global rates proxy:', error)
        return new NextResponse('Internal Server Error', { status: 500 })
    }
}
