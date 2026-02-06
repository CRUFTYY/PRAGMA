export type MarketAsset = {
    symbol: string;
    name: string;
    type: 'STOCK' | 'CRYPTO';
    exchange?: string;
}

export async function searchAssets(query: string, typeFilter?: 'STOCK' | 'CRYPTO'): Promise<MarketAsset[]> {
    if (!query || query.length < 2) return [];

    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) {
        // ... (mock fallback logic)
        return [
            { symbol: 'CVX', name: 'Chevron Corp', type: 'STOCK' },
            { symbol: 'AAPL', name: 'Apple Inc', type: 'STOCK' },
            { symbol: 'BTC', name: 'Bitcoin', type: 'CRYPTO' },
            { symbol: 'ETH', name: 'Ethereum', type: 'CRYPTO' }
        ].filter(a => {
            const matchesQuery = a.name.toLowerCase().includes(query.toLowerCase()) || a.symbol.toLowerCase().includes(query.toLowerCase());
            const matchesType = typeFilter ? a.type === typeFilter : true;
            return matchesQuery && matchesType;
        });
    }

    try {
        const res = await fetch(`https://finnhub.io/api/v1/search?q=${query}&token=${apiKey}`);
        const data = await res.json();

        // Finnhub search result items usually have { symbol, description, type, displaySymbol }
        const assets: MarketAsset[] = (data.result || [])
            .map((item: any) => {
                // Infer type if not provided explicitly by Finnhub
                let assetType: 'STOCK' | 'CRYPTO' = 'STOCK';

                if (item.type && (item.type.toLowerCase().includes('crypto') || item.type.toLowerCase().includes('digital currency'))) {
                    assetType = 'CRYPTO';
                } else if (item.symbol.includes(':') && (item.symbol.includes('BINANCE') || item.symbol.includes('COINBASE') || item.symbol.includes('KRAKEN') || item.symbol.includes('BITFINEX'))) {
                    assetType = 'CRYPTO';
                }

                // Clean up symbol for Crypto (e.g. BINANCE:BTCUSDT -> BTC)
                // However, for unique ID it's better to keep full, but for display we might want short.
                // For now we keep what Finnhub gives to ensure price fetching works.

                return {
                    symbol: item.symbol,
                    name: item.description,
                    type: assetType,
                    exchange: item.displaySymbol
                };
            })
            .filter((asset: MarketAsset) => typeFilter ? asset.type === typeFilter : true)
            .slice(0, 10); // increased limit

        return assets;
    } catch (error) {
        console.error("Market Search Error:", error);
        return [];
    }
}

export async function getLiveQuote(symbol: string): Promise<number> {
    const apiKey = process.env.FINNHUB_API_KEY;
    if (!apiKey) return 0;

    try {
        const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${apiKey}`);
        const data = await res.json();
        return data.c || 0; // 'c' is the current price
    } catch (error) {
        return 0;
    }
}
