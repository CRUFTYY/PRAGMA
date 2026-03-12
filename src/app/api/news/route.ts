import { NextResponse } from 'next/server'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const symbolsParam = searchParams.get('symbols')

        let newsItems: any[] = []

        if (symbolsParam) {
            // Fetch news for specific symbols
            // Yahoo Finance search can take a query string like "AAPL,TSLA"
            const symbols = symbolsParam.split(',').map(s => s.trim()).slice(0, 5) // Limit to top 5 to avoid heavy requests
            
            // We can search for the symbols to get related news
            const query = encodeURIComponent(symbols.join(' '))
            const res = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${query}&newsCount=10&quotesCount=0`)
            if (!res.ok) throw new Error('Finance API error')
            const result = await res.json()
            
            newsItems = result.news || []
        } else {
            // Fetch general market news if no symbols provided (e.g., fallback)
            const res = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=finance&newsCount=10&quotesCount=0`)
            if (!res.ok) throw new Error('Finance API error')
            const result = await res.json()
            
            newsItems = result.news || []
        }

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
        return new NextResponse(JSON.stringify({ error: error.message || 'Failed to fetch news', stack: error.stack, news: [] }), { 
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
