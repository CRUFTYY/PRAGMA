import { NextRequest, NextResponse } from 'next/server'
import { extractCryptoBase } from '@/lib/exchanges'
import { ASSET_LOGOS_ENABLED } from '@/lib/asset-logos'

/**
 * Proxy route to fetch asset logos server-side (no CORS restrictions).
 * Returns the image binary so the client can convert to dataURL for html-to-image.
 *
 * Usage: GET /api/asset-logo?symbol=AAPL&type=STOCK
 *        GET /api/asset-logo?symbol=BINANCE:BTCUSDT&type=CRYPTO
 */
export async function GET(req: NextRequest) {
    if (!ASSET_LOGOS_ENABLED) return new NextResponse(null, { status: 404 })

    const { searchParams } = new URL(req.url)
    const symbol = (searchParams.get('symbol') || '').toUpperCase().trim()
    const type   = (searchParams.get('type')   || 'STOCK').toUpperCase().trim()

    if (!symbol || !/^[A-Z0-9.:]{1,20}$/.test(symbol)) {
        return new NextResponse(null, { status: 400 })
    }

    // Clean crypto symbol using centralised extractor (handles all exchanges)
    const cleanCrypto = extractCryptoBase(symbol)  // e.g. "paxg", "btc", "gold"

    const candidateUrls: string[] = type === 'CRYPTO'
        ? [
            `https://assets.coincap.io/assets/icons/${cleanCrypto}@2x.png`,
            `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${cleanCrypto}.png`,
        ]
        : [
            `https://assets.parqet.com/logos/symbol/${symbol}?format=png`,
            `https://storage.googleapis.com/iex/api/logos/${symbol}.png`,
            `https://logo.clearbit.com/${symbol.toLowerCase()}.com`,
        ]

    for (const url of candidateUrls) {
        try {
            const res = await fetch(url, {
                headers: { 'User-Agent': 'PRAGMA.investments/1.0' },
                // 4s timeout
                signal: AbortSignal.timeout(4000),
            })

            if (!res.ok) continue

            const contentType = res.headers.get('Content-Type') || 'image/png'
            // Reject non-image responses (e.g. HTML error pages)
            if (!contentType.startsWith('image/')) continue

            const buffer = await res.arrayBuffer()

            return new NextResponse(buffer, {
                status: 200,
                headers: {
                    'Content-Type': contentType,
                    'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600',
                    'Access-Control-Allow-Origin': '*',
                },
            })
        } catch {
            // Try next URL
        }
    }

    return new NextResponse(null, { status: 404 })
}
