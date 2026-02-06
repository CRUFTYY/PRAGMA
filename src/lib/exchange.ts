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

export async function fetchExchangeRates(): Promise<ExchangeRates> {
    try {
        const response = await fetch('https://dolarapi.com/v1/dolares', {
            next: { revalidate: 3600 } // Cache for 1 hour
        });

        if (!response.ok) throw new Error('Failed to fetch rates');

        const data = await response.json();
        const rates: ExchangeRates = { ...DEFAULT_RATES };

        // We use USD Blue as the primary reference for ARS calculations
        const blue = data.find((d: any) => d.casa === 'blue');
        if (blue) {
            rates['ARS'] = 1 / blue.venta;
            rates['blue'] = blue.venta;
        }

        const mep = data.find((d: any) => d.casa === 'bolsa');
        if (mep) rates['mep'] = mep.venta;

        const oficial = data.find((d: any) => d.casa === 'oficial');
        if (oficial) rates['oficial'] = oficial.venta;

        const cripto = data.find((d: any) => d.casa === 'cripto');
        if (cripto) rates['cripto'] = cripto.venta;

        return rates;
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        return DEFAULT_RATES;
    }
}
