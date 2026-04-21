import { NextResponse } from 'next/server'
import { LRUCache } from 'lru-cache'

const newsCache = new LRUCache<string, any>({
    max: 100,
    ttl: 1000 * 60 * 5, // 5 minutes cache
})

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const symbolsParam = searchParams.get('symbols')

        let newsItems: any[] = []
        let rawQuery = 'finance' // Default fallback

        if (symbolsParam) {
            // Fetch news for specific symbols if no category or if category is 'Mis Activos'
            const symbols = symbolsParam.split(',').map(s => s.trim()).slice(0, 5)
            rawQuery = symbols.join(' ')
        }

        const query = encodeURIComponent(rawQuery)

        if (newsCache.has(query)) {
            return new NextResponse(JSON.stringify({ news: newsCache.get(query) }), {
                status: 200,
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' 
                }
            });
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4500); // 4.5s internal timeout

        const res = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${query}&newsCount=15&quotesCount=0`, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'application/json'
            }
        })
        clearTimeout(timeoutId);

        if (!res.ok) throw new Error('Yahoo news api failed')
        const result = await res.json()
        
        newsItems = result.news || []

        // Clean up and format the news data
        const formattedNews = newsItems.map(item => ({
            uuid: item.uuid,
            title: item.title,
            publisher: item.publisher,
            link: item.link,
            providerPublishTime: item.providerPublishTime,
            thumbnail: item.thumbnail?.resolutions?.[0]?.url || null,
            relatedTickers: item.relatedTickers || []
        }))

        // Filter out items without links or titles
        const validNews = formattedNews.filter(item => item.title && item.link)

        newsCache.set(query, validNews)

        // Return JSON explicitly
        return new NextResponse(JSON.stringify({ news: validNews }), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                // Cache locally for 15 minutes, revalidate after 1 hour on CDN
                'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' 
            }
        });

    } catch (error: any) {
        console.error('Error fetching market news:', error)
        return new NextResponse(JSON.stringify({ error: 'Failed to fetch news', news: [] }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
