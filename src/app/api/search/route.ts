
import { NextResponse } from 'next/server'
import { searchAssets } from '@/lib/market'

export async function GET(req: Request) {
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

        // Merge results: crypto first (usually what users want for alerts), then stocks
        const merged = [...crypto.slice(0, 10), ...stocks.slice(0, 10)]
        return NextResponse.json(merged)
    } catch (error) {
        console.error('Search error:', error)
        return NextResponse.json([])
    }
}
