// Basic mock price service for MVP

const MOCK_PRICES: Record<string, number> = {
    'BTC': 95000,
    'ETH': 3200,
    'SOL': 140,
    'AAPL': 225,
    'MSFT': 420,
    'USD': 1,
    'EUR': 1.08,
    'ARS': 0.001 // ~1000 ARS = 1 USD
}

export async function getAssetPrice(symbol: string): Promise<number> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 50));

    const upperSymbol = symbol.toUpperCase();
    if (upperSymbol in MOCK_PRICES) {
        // Add some random noise for "live" feel
        const base = MOCK_PRICES[upperSymbol];
        const noise = base * (Math.random() * 0.02 - 0.01); // +/- 1%
        return base + noise;
    }

    return 0; // Unknown asset
}

export async function getBulkPrices(symbols: string[]): Promise<Record<string, number>> {
    const prices: Record<string, number> = {};
    for (const s of symbols) {
        prices[s] = await getAssetPrice(s);
    }
    return prices;
}
