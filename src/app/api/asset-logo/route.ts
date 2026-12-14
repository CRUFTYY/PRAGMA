import { NextRequest, NextResponse } from 'next/server'
import { extractCryptoBase } from '@/lib/exchanges'

const CRYPTO_EXCHANGE_PREFIX = /^(BINANCE|BYBIT|COINBASE|KRAKEN|OKX|OKEX|BINGX|BITSTAMP|KUCOIN|BITGET|GATE|MEXC|HUOBI|HTX):/i
const CRYPTO_PAIR_SUFFIX = /(USDT|USDC|FDUSD|BUSD|TUSD|-USD|\/USD|-USDT|\/USDT|\sUSDT|\sUSDC)$/i

/**
 * Proxy route to fetch asset logos server-side (no CORS restrictions).
 * Returns the image binary so the client can convert to dataURL for html-to-image.
 *
 * Usage: GET /api/asset-logo?symbol=AAPL&type=STOCK
 *        GET /api/asset-logo?symbol=BINANCE:BTCUSDT&type=CRYPTO
 */
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url)
    const rawSymbol = (searchParams.get('symbol') || '').toUpperCase().trim()
    const rawType = (searchParams.get('type') || 'STOCK').toUpperCase().trim()

    if (!rawSymbol || !/^[A-Z0-9.:/_ -]{1,32}$/.test(rawSymbol)) {
        return new NextResponse(null, { status: 400 })
    }

    const isCrypto =
        rawType === 'CRYPTO' ||
        CRYPTO_EXCHANGE_PREFIX.test(rawSymbol) ||
        CRYPTO_PAIR_SUFFIX.test(rawSymbol)

    const cleanCrypto = extractCryptoBase(rawSymbol)
    const cleanStock = rawSymbol
        .replace(/^(NYSE|NASDAQ|AMEX|BCBA|BYMA|ARCA|BATS):/, '')
        .replace(/\.(BA|US|AR|MX|SA)$/, '')

    const candidateUrls: string[] = isCrypto
        ? [
              `https://assets.coincap.io/assets/icons/${cleanCrypto}@2x.png`,
              `https://cdn.jsdelivr.net/gh/spothq/cryptocurrency-icons@master/128/color/${cleanCrypto}.png`,
              `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${cleanCrypto}.png`,
          ]
        : [
              `https://assets.parqet.com/logos/symbol/${encodeURIComponent(cleanStock)}?format=png`,
              `https://financialmodelingprep.com/image-stock/${encodeURIComponent(cleanStock)}.png`,
              `https://storage.googleapis.com/iex/api/logos/${encodeURIComponent(cleanStock)}.png`,
          ]

    for (const url of candidateUrls) {
        try {
            const res = await fetch(url, {
                headers: { 'User-Agent': 'PRAGMA.investments/1.0' },
                signal: AbortSignal.timeout(4000),
            })

            if (!res.ok) continue

            const contentType = res.headers.get('Content-Type') || 'image/png'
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
            // Try next candidate URL
        }
    }

    return new NextResponse(null, { status: 404 })
}
