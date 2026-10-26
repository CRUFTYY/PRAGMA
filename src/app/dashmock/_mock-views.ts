import { getValuedMockPositions, getMockTransactions, MOCK_PRICES } from './_data'

/** Datos de ejemplo para las vistas de /dashmock que antes estaban bloqueadas. Son deterministas: no cambian entre recargas. */

const DAY_MS = 24 * 60 * 60 * 1000
const daysAgo = (days: number) => new Date(Date.now() - days * DAY_MS)

// Gastos e ingresos de los últimos 3 meses (ARS)
const EXPENSE_TEMPLATES: Array<{ description: string; category: string; importance_level: 'VITAL' | 'ESTRATEGICO' | 'FLEXIBLE' | 'ELIMINABLE'; amount: number; is_income?: boolean }> = [
    { description: 'Alquiler', category: 'Vivienda', importance_level: 'VITAL', amount: 650000 },
    { description: 'Supermercado', category: 'Alimentación', importance_level: 'VITAL', amount: 185000 },
    { description: 'Expensas', category: 'Servicios Públicos', importance_level: 'VITAL', amount: 210000 },
    { description: 'Prepaga', category: 'Salud', importance_level: 'VITAL', amount: 132000 },
    { description: 'Nafta', category: 'Transporte', importance_level: 'ESTRATEGICO', amount: 78000 },
    { description: 'Cuota auto', category: 'Deudas y Préstamos', importance_level: 'ESTRATEGICO', amount: 240000 },
    { description: 'Restaurantes', category: 'Entretenimiento', importance_level: 'FLEXIBLE', amount: 92000 },
    { description: 'Ropa', category: 'Ropa y Calzado', importance_level: 'FLEXIBLE', amount: 115000 },
    { description: 'Gimnasio', category: 'Salud', importance_level: 'FLEXIBLE', amount: 48000 },
    { description: 'Netflix', category: 'Suscripciones', importance_level: 'ELIMINABLE', amount: 15000 },
    { description: 'Delivery', category: 'Alimentación', importance_level: 'ELIMINABLE', amount: 74000 },
    { description: 'Salario mensual', category: 'Ingreso Principal', importance_level: 'VITAL', amount: 2800000, is_income: true },
    { description: 'Cupón AL30', category: 'Bonos', importance_level: 'VITAL', amount: 180000, is_income: true },
]

export function getMockExpenses() {
    const rows = [] as Array<Record<string, unknown>>
    // Tres meses: cada plantilla se repite en cada ciclo, con el día del mes escalonado
    for (let cycle = 0; cycle < 3; cycle++) {
        EXPENSE_TEMPLATES.forEach((t, i) => {
            const days = cycle * 30 + 2 + i * 2
            // Variación leve para que los montos no sean idénticos mes a mes
            const drift = 1 + ((cycle * 7 + i * 3) % 9 - 4) / 100
            rows.push({
                id: `exp-${cycle}-${i}`,
                amount: Math.round(t.amount * drift),
                currency: 'ARS',
                executed_at: daysAgo(days).toISOString(),
                description: t.description,
                category: t.category,
                importance_level: t.importance_level,
                is_income: t.is_income ?? false,
                context: null,
                wallet_id: null,
            })
        })
    }
    return rows.sort((a, b) => String(b.executed_at).localeCompare(String(a.executed_at)))
}

export const MOCK_DIAGNOSTIC_WALLETS = [
    { id: 'w-sueldo', name: 'Cuenta Sueldo', currency: 'ARS' },
    { id: 'w-usd', name: 'Caja USD', currency: 'USD' },
]

export const MOCK_COMMERCIAL_PRODUCTS = [
    { id: 'p-diseno', name: 'Pack Diseño Web', cost: 120000, price_full: 450000, is_fractioned: true, parts: 3, price_part: 165000, currency: 'ARS' },
    { id: 'p-clase', name: 'Clase particular', cost: 8000, price_full: 25000, is_fractioned: false, parts: null, price_part: null, currency: 'ARS' },
]

export const MOCK_THESES = [
    { id: 't-nvda', name: 'NVIDIA (NVDA)', thesis_text: 'El capex de los hyperscalers para entrenar modelos sostiene la demanda de GPUs durante los próximos dos ciclos. Entro por tendencia, no por valuación.', created_at: '2025-11-03T14:20:00Z' },
    { id: 't-btc', name: 'Bitcoin (BTC)', thesis_text: 'Adopción institucional vía ETFs y oferta decreciente tras el halving. Horizonte de cuatro años; tamaño limitado al 15% del portafolio.', created_at: '2025-09-14T10:05:00Z' },
    { id: 't-al30', name: 'Bono AL30', thesis_text: 'Carry en dólares con cupón semestral y paridad por debajo de la de GD30. Lo mantengo hasta vencimiento.', created_at: '2025-07-02T09:45:00Z' },
    { id: 't-spy', name: 'SPY', thesis_text: 'Exposición core al índice. Compro en cada corrección mayor al 8% siguiendo el plan de aportes mensuales.', created_at: '2025-05-21T17:30:00Z' },
]

export const MOCK_GOALS = [
    { id: 'g-1', name: 'Libertad financiera', target_amount: 750000, target_date: '2031-12-31', is_active: true, created_at: '2025-06-01T12:00:00Z' },
    { id: 'g-2', name: 'Departamento propio', target_amount: 180000, target_date: '2028-06-30', is_active: true, created_at: '2025-08-15T12:00:00Z' },
]

export const MOCK_BOND_PRICES: Record<string, number> = {
    AL30: 58.4,
    GD30: 60.1,
    AL29: 57.3,
    GD35: 52.8,
}

export const MOCK_DIVIDEND_ASSETS = [
    { symbol: 'SPY', quantity: 120, dividendPerShare: 7.0, nextPaymentDate: '2026-12-22' },
    { symbol: 'MSFT', quantity: 80, dividendPerShare: 3.32, nextPaymentDate: '2026-11-13' },
    { symbol: 'AAPL', quantity: 150, dividendPerShare: 1.04, nextPaymentDate: '2026-11-13' },
    { symbol: 'NVDA', quantity: 450, dividendPerShare: 0.04, nextPaymentDate: '2026-12-26' },
]

/** Serie de precios intradía determinista para los gráficos. Mismo formato que fetchAssetChartData (timestamps en ms). */
export function getMockChartSeries(symbol: string, basePrice: number) {
    const points = 240
    const now = Date.now()
    const stepMs = (6 * 60 * 60 * 1000) / points
    const timestamps: number[] = []
    const prices: number[] = []
    let price = basePrice * 0.97
    for (let i = 0; i < points; i++) {
        // Ruido determinista a partir del índice y del símbolo
        const seed = Math.sin((i + symbol.length) * 12.9898) * 43758.5453
        const noise = (seed - Math.floor(seed)) - 0.5
        price = price * (1 + noise * 0.004) + (basePrice - price) * 0.01
        timestamps.push(now - (points - i) * stepMs)
        prices.push(Number(price.toFixed(2)))
    }
    prices[points - 1] = basePrice
    return {
        timestamps,
        prices,
        meta: {
            symbol,
            shortName: symbol,
            regularMarketPrice: basePrice,
            previousClose: prices[0],
            regularMarketVolume: 1200000,
            currency: 'USD',
            fiftyTwoWeekHigh: basePrice * 1.22,
            fiftyTwoWeekLow: basePrice * 0.61,
        },
    }
}

export function getMockValuedPositions() {
    return getValuedMockPositions()
}

export { getMockTransactions, MOCK_PRICES }
