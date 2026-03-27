import { LRUCache } from 'lru-cache';

const dolarCache = new LRUCache<string, Record<string, DolarRate>>({
    max: 10,
    ttl: 1000 * 60 * 5, // 5 minutes
});

const globalCache = new LRUCache<string, ExchangeRates>({
    max: 10,
    ttl: 1000 * 60 * 60, // 1 hour
});

export type ExchangeRates = {
    [key: string]: number;
};

export const DEFAULT_RATES: ExchangeRates = {
    'USD': 1.0,
    'EUR': 1.08,
    'ARS': 0.0008, // ~1250 ARS/USD fallback
    'blue': 1250,
    'mep': 1200,
    'oficial': 1000,
    'cripto': 1300
};

// Exchange rate API utilities
const EXCHANGE_API_KEY = process.env.EXCHANGE_API_KEY
const BASE_URL = 'https://v6.exchangerate-api.com/v6'
const DOLAR_API_URL = 'https://dolarapi.com/v1/dolares'

export interface DolarRate {
    moneda: string
    casa: string
    nombre: string
    compra: number
    venta: number
    fechaActualizacion: string
}

export async function fetchExchangeRates(): Promise<ExchangeRates> {
    try {
        // Fallback to DolarAPI for basic ARS rates if needed, or implement generic API here
        // For now, let's just return defaults + maybe updated DolarAPI rates mapped to simple keys
        // Run both dependent API calls in parallel to reduce load time waterfall
        const [dolars, globalRates] = await Promise.all([
            fetchDolarRates(),
            fetchGlobalRates()
        ]);
        const rates: ExchangeRates = { ...DEFAULT_RATES };

        if (dolars.blue) rates['blue'] = dolars.blue.venta;
        if (dolars.bolsa) {
            rates['mep'] = dolars.bolsa.venta;
            rates['bolsa'] = dolars.bolsa.venta;
        }
        if (dolars.oficial) rates['oficial'] = dolars.oficial.venta;
        if (dolars.cripto) rates['cripto'] = dolars.cripto.venta;
        if (dolars.contadoconliqui) {
            rates['ccl'] = dolars.contadoconliqui.venta;
            rates['contadoconliqui'] = dolars.contadoconliqui.venta;
        }

        // The API returns "Units per 1 USD" (e.g. BRL: 5.0).
        // Our system expects "USD per 1 Unit" (Multipliers) for D.times(rate).
        // So we invert them.
        for (const [curr, value] of Object.entries(globalRates)) {
            if (value > 0) {
                rates[curr] = 1 / value;
            }
        }

        // Update ARS based on Blue (as the most liquid and realistic rate)
        if (rates['blue']) {
            rates['ARS'] = 1 / rates['blue'];
            rates['BLUE'] = rates['blue']; // Also available as divisor
        }

        // FINAL SANITY CHECK: USD is the base currency, it must ALWAYS be 1.0.
        // This prevents external APIs or loop errors from creating a 0.8 factor.
        rates['USD'] = 1.0;
        rates['USDT'] = 1.0;
        rates['USDC'] = 1.0;

        return rates;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        return DEFAULT_RATES;
    }
}

async function fetchGlobalRates(): Promise<ExchangeRates> {
    const cacheKey = 'global_rates';
    if (globalCache.has(cacheKey)) {
        return globalCache.get(cacheKey)!;
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);

        const res = await fetch('https://open.er-api.com/v6/latest/USD', { 
            cache: 'no-store',
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!res.ok) return {};
        const data = await res.json();
        const rates = data.rates || {};
        globalCache.set(cacheKey, rates);
        return rates;
    } catch (e) {
        console.error('Error fetching global rates:', e);
        return {};
    }
}

export async function fetchDolarRates(): Promise<Record<string, DolarRate>> {
    const cacheKey = 'dolar_rates';
    if (dolarCache.has(cacheKey)) {
        return dolarCache.get(cacheKey)!;
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);

        const response = await fetch(DOLAR_API_URL, {
            cache: 'no-store',
            signal: controller.signal
        })
        clearTimeout(timeoutId);

        if (!response.ok) {
            console.error('DolarAPI fetch failed:', response.status, response.statusText)
            throw new Error('Failed to fetch dolar rates')
        }

        const data: any[] = await response.json()
        
        // Transform to map for easier access
        const rates: Record<string, DolarRate> = {}
        data.forEach(rate => {
            // Ensure numeric values are numbers
            const cleanRate = {
                ...rate,
                compra: Number(rate.compra),
                venta: Number(rate.venta)
            }
            rates[rate.casa] = cleanRate // 'oficial', 'blue', 'bolsa' (MEP), 'contadoconliqui' (CCL), etc.
        })

        dolarCache.set(cacheKey, rates);
        return rates
    } catch (error) {
        console.error('Error fetching dolar rates:', error)
        // Return a basic fallback to avoid permanent loading state if API fails
        return {
            blue: { moneda: 'USD', casa: 'blue', nombre: 'Blue', compra: 1180, venta: 1200, fechaActualizacion: new Date().toISOString() },
            bolsa: { moneda: 'USD', casa: 'bolsa', nombre: 'MEP', compra: 1150, venta: 1160, fechaActualizacion: new Date().toISOString() }
        } as Record<string, DolarRate>
    }
}

export async function getExchangeRate(from: string, to: string): Promise<number> {
    // Default fallback
    if (from === to) return 1

    try {
        const response = await fetch(
            `${BASE_URL}/${EXCHANGE_API_KEY}/pair/${from}/${to}`,
            { next: { revalidate: 3600 } }
        )
        const data = await response.json()
        return data.conversion_rate
    } catch (error) {
        console.error(`Error fetching rate ${from}->${to}:`, error)
        return 1
    }
}
