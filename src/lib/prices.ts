import { getLiveQuote } from './market'

// Basic mock price service for MVP (Fallback)
const MOCK_PRICES: Record<string, number> = {
    'BTC': 95000,
    'ETH': 3200,
    'SOL': 140,
    'AAPL': 225,
    'MSFT': 420,
    'USD': 1,
    'EUR': 1.08,
    'ARS': 0.001
}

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
    // Process in parallel for high performance
    const results = await Promise.all(symbols.map(async s => ({ symbol: s, price: await getAssetPrice(s) })));
    results.forEach(r => prices[r.symbol] = r.price);
    return prices;
}
