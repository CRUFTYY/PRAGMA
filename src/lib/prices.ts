import { getLiveQuote } from './market'

// ... existing code ...

export async function getAssetPrice(symbol: string): Promise<number> {
    if (!symbol) return 0;
    const upperSymbol = symbol.toUpperCase();

    // Base currency check
    if (upperSymbol === 'USD') return 1;

    // Try to get live quote first
    const livePrice = await getLiveQuote(upperSymbol);
    return livePrice;
}

export async function getBulkPrices(symbols: string[]): Promise<Record<string, number>> {
    const prices: Record<string, number> = {};
    // Wrap in a global timeout to prevent layout blockage (max 4.5s wait)
    const timeoutPromise = new Promise<Record<string, number>>((resolve) => 
        setTimeout(() => resolve(prices), 4500)
    );

    const fetchPromise = (async () => {
        // Process in parallel for high performance
        const results = await Promise.all(symbols.map(async s => ({ symbol: s, price: await getAssetPrice(s) })));
        results.forEach(r => prices[r.symbol] = r.price);
        return prices;
    })();

    return Promise.race([fetchPromise, timeoutPromise]);
}
