import { NextResponse } from 'next/server'
import { searchAssets } from '@/lib/market'
import { createClient } from '@/lib/supabase-server'
import { checkRateLimit } from '@/lib/rate-limit'

export async function GET(req: Request) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        return new NextResponse('Unauthorized', { status: 401 })
    }

    // Rate Limit Check (60 requests per minute per user)
    const isAllowed = checkRateLimit('search_api', user.id, 60, 60)
    if (!isAllowed) {
        return new NextResponse('Too Many Requests', { status: 429 })
    }

    const { searchParams } = new URL(req.url)
    const query = searchParams.get('q')
    const type = searchParams.get('type') as 'STOCK' | 'CRYPTO' | undefined

    if (!query) {
        return NextResponse.json([])
    }

    try {
        // If type specified, search only that type
        if (type) {
            const results = await searchAssets(query, type)
            return NextResponse.json(results)
        }

        // Otherwise, search both stocks AND crypto in parallel
        const [stocks, crypto] = await Promise.all([
            searchAssets(query, 'STOCK'),
            searchAssets(query, 'CRYPTO')
        ])

        // Merge and smart sort
        const allResults = [...stocks, ...crypto]
        const upperQuery = query.toUpperCase()
        const isLikelyTicker = /^[A-Z]{1,5}$/.test(upperQuery) // Short, no numbers = likely stock or main crypto

        const presorted = allResults.sort((a, b) => {
            const aSym = a.symbol.toUpperCase()
            const bSym = b.symbol.toUpperCase()

            // 1. Exact Match (Highest Priority)
            if (aSym === upperQuery && bSym !== upperQuery) return -1
            if (bSym === upperQuery && aSym !== upperQuery) return 1

            // 2. Asset Type Bias (Heuristic)
            // If query looks like a standard ticker (e.g. CVX, AAPL), prefer STOCK slightly
            // unless it's a known major crypto (handled by exact match or length)
            if (isLikelyTicker) {
                if (a.type === 'STOCK' && b.type !== 'STOCK') return -1
                if (b.type === 'STOCK' && a.type !== 'STOCK') return 1
            }

            // 3. Length (Shorter symbols are usually the main asset)
            // e.g. "BTC" (3) vs "BTCUP" (5) -> BTC wins
            return aSym.length - bSym.length
        })

        return NextResponse.json(presorted.slice(0, 20))
    } catch (error) {
        console.error('Search error:', error)
        return NextResponse.json([])
    }
}
