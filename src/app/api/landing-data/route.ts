import { NextResponse } from 'next/server'
import { getLiveQuote } from '@/lib/market'

export const revalidate = 60 // Cache for 60 seconds

export async function GET() {
    try {
        // Fetch key assets in parallel
        const [btc, nvda, spy] = await Promise.all([
            getLiveQuote('BINANCE:BTCUSDT'),
            getLiveQuote('NVDA'),
            getLiveQuote('SPY')
        ])

        return NextResponse.json({
            BTC: btc,
            NVDA: nvda,
            SPY: spy,
            timestamp: Date.now()
        })
    } catch (error) {
        console.error('Landing data fetch error:', error)
        // Return fallback data if API fails
        return NextResponse.json({
            BTC: 68500,
            NVDA: 128.50,
            SPY: 510.20,
            timestamp: Date.now()
        })
    }
}
