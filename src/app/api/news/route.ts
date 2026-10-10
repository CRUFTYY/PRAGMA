import { NextResponse } from 'next/server'
import { LRUCache } from 'lru-cache'

type NewsItem = {
    uuid: string
    title: string
    publisher: string
    link: string
    providerPublishTime: number
    thumbnail: string | null
    relatedTickers: string[]
}

const newsCache = new LRUCache<string, NewsItem[]>({
    max: 200,
    ttl: 1000 * 60 * 5, // 5 minutos por término
})

const YAHOO_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
}

/** Token que el widget usa para pedir noticias generales de mercado. */
const GLOBAL_TOKEN = '_GLOBAL'

// Yahoo no devuelve noticias buscando por ticker cripto ("BTC", "BTC-USD"), sí por nombre
const CRYPTO_NAMES: Record<string, string> = {
    BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', XRP: 'XRP ripple', ADA: 'cardano',
    DOGE: 'dogecoin', BNB: 'binance coin', DOT: 'polkadot', AVAX: 'avalanche crypto',
    LINK: 'chainlink', MATIC: 'polygon crypto', LTC: 'litecoin', USDT: 'tether', USDC: 'USD coin',
}

/** Convierte un símbolo del portafolio en un término que Yahoo entiende. */
function toSearchTerm(raw: string): string | null {
    if (raw === GLOBAL_TOKEN) return 'stock market'
    let s = raw.trim().toUpperCase()
    if (!s || s === 'CASH' || s === 'LIQUIDEZ' || s === 'USD' || s === 'ARS') return null
    if (s === '^MERV') return 'Argentina' // Yahoo no tiene noticias del índice Merval ni de búsquedas más específicas
    s = s.replace(/^[A-Z0-9]+:/, '')        // BINANCE:BTCUSDT → BTCUSDT
    s = s.replace(/\.BA$/, '')               // CEDEAR AAPL.BA → AAPL
    const cryptoBase = s.replace(/(-?USDT|-?USDC|-USD)$/, '')
    if (CRYPTO_NAMES[cryptoBase]) return CRYPTO_NAMES[cryptoBase]
    return s
}

async function searchNews(term: string, signal: AbortSignal): Promise<NewsItem[]> {
    const cached = newsCache.get(term)
    if (cached) return cached

    const res = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(term)}&newsCount=15&quotesCount=0`, {
        signal,
        headers: YAHOO_HEADERS,
    })
    if (!res.ok) throw new Error(`Yahoo news ${res.status} para "${term}"`)
    const result = await res.json()

    const items: NewsItem[] = (result.news || [])
        .map((item: any) => ({
            uuid: item.uuid,
            title: item.title,
            publisher: item.publisher,
            link: item.link,
            providerPublishTime: item.providerPublishTime,
            thumbnail: item.thumbnail?.resolutions?.[0]?.url || null,
            relatedTickers: item.relatedTickers || [],
        }))
        .filter((item: NewsItem) => item.title && item.link)

    newsCache.set(term, items)
    return items
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url)
    const symbols = (searchParams.get('symbols') || GLOBAL_TOKEN).split(',').slice(0, 5)

    // Yahoo no acepta varios símbolos en una búsqueda (devuelve 0): un pedido por término, en paralelo
    const terms = Array.from(new Set(symbols.map(toSearchTerm).filter((t): t is string => !!t)))
    if (terms.length === 0) terms.push('stock market')

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 4500)

    const results = await Promise.allSettled(terms.map(term => searchNews(term, controller.signal)))
    clearTimeout(timeoutId)

    const failed = results.filter(r => r.status === 'rejected')
    failed.forEach(r => console.error('Error fetching market news:', (r as PromiseRejectedResult).reason))

    if (failed.length === results.length) {
        return NextResponse.json({ error: 'Failed to fetch news', news: [] }, { status: 502 })
    }

    // Unir, quitar duplicados y ordenar de más nueva a más vieja
    const seen = new Set<string>()
    const news = results
        .flatMap(r => (r.status === 'fulfilled' ? r.value : []))
        .filter(item => (seen.has(item.uuid) ? false : (seen.add(item.uuid), true)))
        .sort((a, b) => b.providerPublishTime - a.providerPublishTime)
        .slice(0, 30)

    return NextResponse.json({ news }, {
        headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600' },
    })
}
