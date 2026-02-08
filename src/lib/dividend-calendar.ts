import { addMonths, startOfMonth, isAfter, setMonth, setYear, format, getMonth, getYear } from 'date-fns'
import { es } from 'date-fns/locale'

// Map of Ticker -> Payment Months (0-indexed: Jan=0, Feb=1, etc.)
// Based on historical patterns for major US stocks
const DIVIDEND_SCHEDULE: Record<string, number[]> = {
    // Tech
    'AAPL': [1, 4, 7, 10], // Feb, May, Aug, Nov
    'MSFT': [2, 5, 8, 11], // Mar, Jun, Sep, Dec
    'NVDA': [2, 5, 8, 11],
    'AVGO': [2, 5, 8, 11],
    'CSCO': [0, 3, 6, 9], // Jan, Apr, Jul, Oct
    'IBM': [2, 5, 8, 11],
    'INTC': [2, 5, 8, 11],
    'TXN': [1, 4, 7, 10],
    'QCOM': [2, 5, 8, 11],

    // Consumer
    'KO': [3, 6, 9, 11], // Apr, Jul, Oct, Dec
    'PEP': [0, 2, 5, 8],  // Jan, Mar, Jun, Sep
    'MCD': [2, 5, 8, 11],
    'PG': [1, 4, 7, 10],
    'JNJ': [2, 5, 8, 11],
    'WMT': [0, 3, 4, 8],  // Irregular but approx
    'COST': [1, 4, 7, 10],
    'HD': [2, 5, 8, 11],
    'LOW': [1, 4, 7, 10],
    'NKE': [3, 6, 9, 11], // Apr, Jul, Oct, Dec
    'SBUX': [1, 4, 7, 10],
    'TGT': [2, 5, 8, 11],

    // Financials
    'JPM': [0, 3, 6, 9],
    'BAC': [2, 5, 8, 11],
    'WFC': [2, 5, 8, 11],
    'C': [1, 4, 7, 10],
    'GS': [2, 5, 8, 11],
    'MS': [0, 4, 7, 10],
    'V': [2, 5, 8, 11],
    'MA': [1, 4, 7, 10],
    'AXP': [1, 4, 7, 10],
    'BLK': [2, 5, 8, 11],

    // Energy / Ind
    'XOM': [2, 5, 8, 11],
    'CVX': [2, 5, 8, 11],
    'CAT': [1, 4, 7, 10],
    'DE': [1, 4, 7, 10],
    'LMT': [2, 5, 8, 11],
    'MMM': [2, 5, 8, 11],
    'UPS': [2, 5, 8, 11],
    'RTX': [2, 5, 8, 11],

    // Real Estate / Telecom
    'O': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], // Monthly!
    'AMT': [0, 3, 6, 9],
    'T': [1, 4, 7, 10],
    'VZ': [1, 4, 7, 10],

    // Healthcare
    'PFE': [2, 5, 8, 11],
    'ABBV': [1, 4, 7, 10],
    'LLY': [2, 5, 8, 11],
    'MRK': [0, 3, 6, 9],
    'BMY': [1, 4, 7, 10],
    'AMGN': [2, 5, 8, 11],
    'GILD': [2, 5, 8, 11],
}

export function getEstimatedNextPayment(symbol: string): string | null {
    const months = DIVIDEND_SCHEDULE[symbol.toUpperCase()]
    if (!months) return null

    const today = new Date()
    const currentMonth = getMonth(today)
    const currentYear = getYear(today)

    // Find the first month in the list that is > currentMonth
    // Or if none, wrap to next year's first month
    let nextMonthIndex = months.find(m => m > currentMonth)
    let nextYear = currentYear

    if (nextMonthIndex === undefined) {
        nextMonthIndex = months[0]
        nextYear = currentYear + 1
    }

    // Consultar el día exacto es imposible sin pagar, asumimos el 15 como "mid-month" estimation
    // o simplemente decimos el Mes.
    // "Mayo 2025" es safer.
    const date = new Date(nextYear, nextMonthIndex, 15)
    return format(date, 'MMMM yyyy', { locale: es })
}
