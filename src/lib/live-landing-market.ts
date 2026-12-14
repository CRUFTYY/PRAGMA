import { fetchDolarRates, DEFAULT_RATES } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'

export interface LiveDolarItem {
    name: 'Oficial' | 'MEP' | 'CCL' | 'Blue' | 'Cripto'
    sell: number
}

export interface LiveLandingMarketData {
    dolarRates: LiveDolarItem[]
    mepRate: number
    cclRate: number
    blueRate: number
    oficialRate: number
    criptoRate: number
    quotes: {
        btc: number
        spy: number
        nvda: number
        al30d: number
        gd30d: number
    }
    isLive: boolean
    updatedAt: number
}

declare global {
    var __pragmaLandingMarketCache: { data: LiveLandingMarketData; ts: number } | undefined
}

const LANDING_MARKET_TTL = 5 * 60 * 1000 // 5 minutos

const FALLBACK_DATA: LiveLandingMarketData = {
    dolarRates: [
        { name: 'Oficial', sell: DEFAULT_RATES.oficial },
        { name: 'MEP', sell: DEFAULT_RATES.mep },
        { name: 'CCL', sell: 1215 },
        { name: 'Blue', sell: DEFAULT_RATES.blue },
        { name: 'Cripto', sell: DEFAULT_RATES.cripto },
    ],
    mepRate: DEFAULT_RATES.mep,
    cclRate: 1215,
    blueRate: DEFAULT_RATES.blue,
    oficialRate: DEFAULT_RATES.oficial,
    criptoRate: DEFAULT_RATES.cripto,
    quotes: {
        btc: 95000,
        spy: 560,
        nvda: 135,
        al30d: 58.4,
        gd30d: 60.1,
    },
    isLive: false,
    updatedAt: 0,
}

/**
 * Obtiene en servidor las cotizaciones reales del dólar argentino (DolarAPI)
 * y referencias clave de mercado (BTC, SPY, NVDA, AL30D, GD30D) con caché
 * de 5 min y tope de espera de 2s para no frenar el SSR.
 */
export async function fetchLiveLandingMarket(): Promise<LiveLandingMarketData> {
    const cached = globalThis.__pragmaLandingMarketCache
    if (cached && Date.now() - cached.ts < LANDING_MARKET_TTL) {
        return cached.data
    }

    const timeoutPromise = new Promise<null>((resolve) =>
        setTimeout(() => resolve(null), 2000),
    )

    const workPromise = (async (): Promise<LiveLandingMarketData> => {
        const [dolarsRes, pricesRes] = await Promise.allSettled([
            fetchDolarRates(),
            getBulkPrices(['BINANCE:BTCUSDT', 'SPY', 'NVDA', 'AL30D.BA', 'GD30D.BA']),
        ])

        const dolars = dolarsRes.status === 'fulfilled' ? dolarsRes.value : {}
        const prices = pricesRes.status === 'fulfilled' ? pricesRes.value : {}

        const oficial = Math.round(dolars.oficial?.venta || FALLBACK_DATA.oficialRate)
        const mep = Math.round(dolars.bolsa?.venta || FALLBACK_DATA.mepRate)
        const ccl = Math.round(dolars.contadoconliqui?.venta || FALLBACK_DATA.cclRate)
        const blue = Math.round(dolars.blue?.venta || FALLBACK_DATA.blueRate)
        const cripto = Math.round(dolars.cripto?.venta || FALLBACK_DATA.criptoRate)

        const rawAl30 = prices['AL30D.BA'] || 0
        const rawGd30 = prices['GD30D.BA'] || 0
        // Bonistas/Yahoo pueden devolver precio por lámina de 100 o unitario (0-2)
        const al30d = rawAl30 > 2 && rawAl30 < 200 ? rawAl30 : FALLBACK_DATA.quotes.al30d
        const gd30d = rawGd30 > 2 && rawGd30 < 200 ? rawGd30 : FALLBACK_DATA.quotes.gd30d

        const hasLiveDolars = Boolean(
            dolars.oficial?.venta &&
                dolars.bolsa?.venta &&
                dolars.contadoconliqui?.venta &&
                dolars.blue?.venta,
        )

        const data: LiveLandingMarketData = {
            dolarRates: [
                { name: 'Oficial', sell: oficial },
                { name: 'MEP', sell: mep },
                { name: 'CCL', sell: ccl },
                { name: 'Blue', sell: blue },
                { name: 'Cripto', sell: cripto },
            ],
            mepRate: mep,
            cclRate: ccl,
            blueRate: blue,
            oficialRate: oficial,
            criptoRate: cripto,
            quotes: {
                btc: prices['BINANCE:BTCUSDT'] > 0 ? Math.round(prices['BINANCE:BTCUSDT']) : FALLBACK_DATA.quotes.btc,
                spy: prices['SPY'] > 0 ? Math.round(prices['SPY']) : FALLBACK_DATA.quotes.spy,
                nvda: prices['NVDA'] > 0 ? Math.round(prices['NVDA']) : FALLBACK_DATA.quotes.nvda,
                al30d,
                gd30d,
            },
            isLive: hasLiveDolars,
            updatedAt: Date.now(),
        }

        if (hasLiveDolars) {
            globalThis.__pragmaLandingMarketCache = { data, ts: Date.now() }
        }
        return data
    })()

    try {
        const result = await Promise.race([workPromise, timeoutPromise])
        return result ?? cached?.data ?? FALLBACK_DATA
    } catch {
        return cached?.data ?? FALLBACK_DATA
    }
}
