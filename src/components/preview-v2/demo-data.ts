import Decimal from 'decimal.js'

export type DemoAssetClass = 'CEDEAR' | 'BOND' | 'CRYPTO' | 'FIAT'
export type DemoLogoKind = 'STOCK' | 'CRYPTO' | 'FIAT' | 'BOND' | 'FUND'

export interface DemoPositionSeed {
    symbol: string
    name: string
    assetClass: DemoAssetClass
    logoType: DemoLogoKind
    broker: string
    quantity: number
    averageCostUsd: number
    currentPriceUsd: number
    isArsDenominated?: boolean
    thesisId?: string
}

export interface DemoThesis {
    id: string
    reg: string
    symbol: string
    assetName: string
    logoType: DemoLogoKind
    operation: string
    date: string
    status: 'ACTIVA' | 'INVALIDADA' | 'EN_REVISION'
    pnlPct: number
    quote: string
    auditNote: string
    tags: string[]
}

export interface DemoTransaction {
    id: string
    symbol: string
    logoType: DemoLogoKind
    type: 'COMPRA' | 'VENTA'
    quantity: number
    unitPriceUsd: number
    date: string
    broker: string
    hasThesis: boolean
}

export const DEMO_MEP_RATE = 1185

export const DEMO_DOLAR_RATES = [
    { name: 'Oficial', sell: 1048 },
    { name: 'MEP', sell: 1185 },
    { name: 'CCL', sell: 1212 },
    { name: 'Blue', sell: 1230 },
    { name: 'Cripto', sell: 1224 },
] as const

/**
 * Cartera ilustrativa realista para un inversor minorista argentino (~US$ 28.500):
 * - 40% CEDEARs (SPY, KO, NVDA)
 * - 25% Bonos soberanos AR (AL30, GD30)
 * - 15% Cripto (BTC, USDT)
 * - 20% Liquidez (USD MEP + ARS)
 */
export const DEMO_POSITIONS: DemoPositionSeed[] = [
    {
        symbol: 'SPY',
        name: 'S&P 500 (CEDEAR 20:1)',
        assetClass: 'CEDEAR',
        logoType: 'STOCK',
        broker: 'Balanz',
        quantity: 10,
        averageCostUsd: 492,
        currentPriceUsd: 560,
        thesisId: 'spy',
    },
    {
        symbol: 'AL30',
        name: 'Bonar 2030 (Ley AR)',
        assetClass: 'BOND',
        logoType: 'BOND',
        broker: 'IOL',
        quantity: 7500,
        averageCostUsd: 0.5133,
        currentPriceUsd: 0.584,
        thesisId: 'al30',
    },
    {
        symbol: 'USD',
        name: 'Liquidez USD MEP',
        assetClass: 'FIAT',
        logoType: 'FIAT',
        broker: 'Caja comitente',
        quantity: 4200,
        averageCostUsd: 1,
        currentPriceUsd: 1,
    },
    {
        symbol: 'BTC',
        name: 'Bitcoin Spot',
        assetClass: 'CRYPTO',
        logoType: 'CRYPTO',
        broker: 'Binance',
        quantity: 0.033,
        averageCostUsd: 86666.67,
        currentPriceUsd: 95000,
        thesisId: 'btc',
    },
    {
        symbol: 'KO',
        name: 'Coca-Cola (CEDEAR 5:1)',
        assetClass: 'CEDEAR',
        logoType: 'STOCK',
        broker: 'PPI',
        quantity: 50,
        averageCostUsd: 59.6,
        currentPriceUsd: 62,
        thesisId: 'ko',
    },
    {
        symbol: 'GD30',
        name: 'Global 2030 (Ley NY)',
        assetClass: 'BOND',
        logoType: 'BOND',
        broker: 'Balanz',
        quantity: 4567,
        averageCostUsd: 0.5518,
        currentPriceUsd: 0.601,
        thesisId: 'al30',
    },
    {
        symbol: 'NVDA',
        name: 'NVIDIA (CEDEAR 24:1)',
        assetClass: 'CEDEAR',
        logoType: 'STOCK',
        broker: 'IOL',
        quantity: 20,
        averageCostUsd: 153.5,
        currentPriceUsd: 135,
        thesisId: 'nvda',
    },
    {
        symbol: 'ARS',
        name: 'Liquidez en pesos (FCI T+0)',
        assetClass: 'FIAT',
        logoType: 'FIAT',
        broker: 'IOL',
        quantity: 1500,
        averageCostUsd: 1,
        currentPriceUsd: 1,
        isArsDenominated: true,
    },
    {
        symbol: 'USDT',
        name: 'Tether (Reserva cripto)',
        assetClass: 'CRYPTO',
        logoType: 'CRYPTO',
        broker: 'Binance',
        quantity: 1140,
        averageCostUsd: 1,
        currentPriceUsd: 1,
    },
]

export const DEMO_THESES: DemoThesis[] = [
    {
        id: 'al30',
        reg: '#104',
        symbol: 'AL30',
        assetName: 'Bonar 2030 (Ley AR)',
        logoType: 'BOND',
        operation: '7.500 VN, Compra MEP',
        date: '14/08/2026',
        status: 'ACTIVA',
        pnlPct: 13.8,
        quote: 'Busco flujo semestral en dólares con paridad por debajo de GD30. Mantengo hasta el próximo corte de cupón salvo deterioro sostenido de reservas.',
        auditNote: 'Dentro de plan: el peso en renta fija soberana se mantiene debajo del tope del 30%.',
        tags: ['Soberano AR', 'Renta fija'],
    },
    {
        id: 'nvda',
        reg: '#112',
        symbol: 'NVDA',
        assetName: 'NVIDIA (CEDEAR)',
        logoType: 'STOCK',
        operation: '20 u., Compra en máximo',
        date: '02/10/2026',
        status: 'INVALIDADA',
        pnlPct: -12.1,
        quote: 'Entré después del balance por miedo a quedarme afuera de la suba, sin esperar retroceso al soporte ni definir precio de salida.',
        auditNote: 'Sesgo detectado (FOMO): entrada fuera de regla de tamaño. Pendiente decidir recorte o espera.',
        tags: ['CEDEAR', 'Fuera de plan'],
    },
    {
        id: 'spy',
        reg: '#091',
        symbol: 'SPY',
        assetName: 'S&P 500 (CEDEAR)',
        logoType: 'STOCK',
        operation: '10 u., Aporte escalonado',
        date: '19/05/2026',
        status: 'ACTIVA',
        pnlPct: 13.8,
        quote: 'Base de largo plazo dolarizada. Sumo posición todos los meses sin intentar adivinar pisos.',
        auditNote: 'Cumple disciplina de aporte periódico.',
        tags: ['Índice core', 'Largo plazo'],
    },
    {
        id: 'btc',
        reg: '#098',
        symbol: 'BTC',
        assetName: 'Bitcoin Spot',
        logoType: 'CRYPTO',
        operation: '0,033 BTC, Spot',
        date: '27/06/2026',
        status: 'EN_REVISION',
        pnlPct: 9.6,
        quote: 'Cobertura asimétrica de largo plazo con tope estricto del 15% del patrimonio total.',
        auditNote: 'En seguimiento: la exposición cripto total es 15,0%, justo en el límite fijado.',
        tags: ['Cripto', 'Tope 15%'],
    },
]

export const DEMO_TRANSACTIONS: DemoTransaction[] = [
    {
        id: 'tx-1',
        symbol: 'NVDA',
        logoType: 'STOCK',
        type: 'COMPRA',
        quantity: 20,
        unitPriceUsd: 153.5,
        date: '02/10/2026',
        broker: 'IOL',
        hasThesis: true,
    },
    {
        id: 'tx-2',
        symbol: 'AL30',
        logoType: 'BOND',
        type: 'COMPRA',
        quantity: 7500,
        unitPriceUsd: 0.5133,
        date: '14/08/2026',
        broker: 'IOL',
        hasThesis: true,
    },
    {
        id: 'tx-3',
        symbol: 'GD30',
        logoType: 'BOND',
        type: 'COMPRA',
        quantity: 4567,
        unitPriceUsd: 0.5518,
        date: '04/07/2026',
        broker: 'Balanz',
        hasThesis: true,
    },
    {
        id: 'tx-4',
        symbol: 'BTC',
        logoType: 'CRYPTO',
        type: 'COMPRA',
        quantity: 0.033,
        unitPriceUsd: 86666.67,
        date: '27/06/2026',
        broker: 'Binance',
        hasThesis: true,
    },
    {
        id: 'tx-5',
        symbol: 'KO',
        logoType: 'STOCK',
        type: 'COMPRA',
        quantity: 50,
        unitPriceUsd: 59.6,
        date: '11/06/2026',
        broker: 'PPI',
        hasThesis: true,
    },
    {
        id: 'tx-6',
        symbol: 'SPY',
        logoType: 'STOCK',
        type: 'COMPRA',
        quantity: 10,
        unitPriceUsd: 492,
        date: '19/05/2026',
        broker: 'Balanz',
        hasThesis: true,
    },
]

export const DEMO_LEAKS = [
    { desc: 'Delivery y comidas fuera de plan', monthlyUsd: 54, level: 'Eliminable' },
    { desc: 'Suscripciones sin uso', monthlyUsd: 24, level: 'Eliminable' },
    { desc: 'Comisiones por operar sin plan', monthlyUsd: 18, level: 'Evitable' },
    { desc: 'Compras impulsivas menores', monthlyUsd: 42, level: 'Flexible' },
] as const

export const DEMO_GOALS = [
    { id: 'g-1', name: 'Fondo de reserva en USD', targetUsd: 6000, currentUsd: 5700, targetDate: 'Dic 2026' },
    { id: 'g-2', name: 'Cartera de renta en dólares', targetUsd: 50000, currentUsd: 28500, targetDate: 'Dic 2029' },
] as const

export const DEMO_BACKTEST_1Y = [
    { date: 'Ene', portfolio: 0, spy: 0, btc: 0 },
    { date: 'Feb', portfolio: 1.2, spy: 1.5, btc: 6.4 },
    { date: 'Mar', portfolio: 2.8, spy: 2.4, btc: 11.2 },
    { date: 'Abr', portfolio: -1.4, spy: -1.8, btc: -4.6 },
    { date: 'May', portfolio: 1.9, spy: 1.1, btc: 4.8 },
    { date: 'Jun', portfolio: 3.4, spy: 2.9, btc: 8.5 },
    { date: 'Jul', portfolio: 4.1, spy: 3.8, btc: 12.1 },
    { date: 'Ago', portfolio: 2.2, spy: 3.1, btc: 7.4 },
    { date: 'Sep', portfolio: 4.6, spy: 4.9, btc: 15.8 },
    { date: 'Oct', portfolio: 3.9, spy: 5.4, btc: 18.2 },
    { date: 'Nov', portfolio: 6.2, spy: 6.8, btc: 22.4 },
    { date: 'Dic', portfolio: 8.4, spy: 6.6, btc: 26.1 },
]

export const DEMO_RADAR_DATA = [
    { subject: 'Liquidez', A: 82, fullMark: 100 },
    { subject: 'Diversificación', A: 76, fullMark: 100 },
    { subject: 'Control Riesgo', A: 74, fullMark: 100 },
    { subject: 'Disciplina', A: 68, fullMark: 100 },
    { subject: 'Renta Fija', A: 78, fullMark: 100 },
    { subject: 'Cobertura USD', A: 88, fullMark: 100 },
]

export const DEMO_RADAR_INSIGHTS: Record<string, string> = {
    Liquidez: '20% en caja USD MEP y FCI T+0 te permite aprovechar caídas sin malvender posiciones núcleo.',
    Diversificación: 'Exposición repartida entre índices US, bonos soberanos argentinos, tecnología, consumo y cripto.',
    'Control Riesgo': 'Beta ponderada de 0,78 frente al S&P 500; el peso cripto está acotado al 15% objetivo.',
    Disciplina: '83% de las operaciones recientes tienen tesis escrita antes de entrar; 1 entrada por impulso (NVDA).',
    'Renta Fija': '25% en bonos AL30 y GD30 con amortización semestral y cobertura entre legislación local y NY.',
    'Cobertura USD': 'Más del 94% de la cartera está valuada directa o implícitamente en dólares financieros.',
}

export interface DemoCedearArbitrage {
    symbol: string
    name: string
    ratio: number
    priceArs: number
    underlyingUsd: number
}

export const DEMO_CEDEAR_ARBITRAGE: DemoCedearArbitrage[] = [
    { symbol: 'SPY', name: 'SPDR S&P 500 ETF', ratio: 20, priceArs: 34250, underlyingUsd: 560.0 },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', ratio: 24, priceArs: 6910, underlyingUsd: 135.0 },
    { symbol: 'KO', name: 'The Coca-Cola Co.', ratio: 5, priceArs: 15020, underlyingUsd: 62.0 },
    { symbol: 'AAPL', name: 'Apple Inc.', ratio: 20, priceArs: 13680, underlyingUsd: 225.0 },
]

export const DEMO_GAP_HISTORY = [
    { month: 'Ene', oficial: 965, mep: 1125, ccl: 1152, brechaPct: 16.6 },
    { month: 'Feb', oficial: 978, mep: 1138, ccl: 1164, brechaPct: 16.4 },
    { month: 'Mar', oficial: 990, mep: 1150, ccl: 1178, brechaPct: 16.2 },
    { month: 'Abr', oficial: 1002, mep: 1142, ccl: 1169, brechaPct: 14.0 },
    { month: 'May', oficial: 1012, mep: 1160, ccl: 1188, brechaPct: 14.6 },
    { month: 'Jun', oficial: 1020, mep: 1174, ccl: 1205, brechaPct: 15.1 },
    { month: 'Jul', oficial: 1028, mep: 1192, ccl: 1221, brechaPct: 16.0 },
    { month: 'Ago', oficial: 1034, mep: 1178, ccl: 1206, brechaPct: 13.9 },
    { month: 'Sep', oficial: 1039, mep: 1168, ccl: 1195, brechaPct: 12.4 },
    { month: 'Oct', oficial: 1043, mep: 1176, ccl: 1204, brechaPct: 12.8 },
    { month: 'Nov', oficial: 1046, mep: 1181, ccl: 1209, brechaPct: 12.9 },
    { month: 'Dic', oficial: 1048, mep: 1185, ccl: 1212, brechaPct: 13.1 },
]

export const DEMO_DIVIDENDS = [
    { symbol: 'SPY', qty: 10, annualPerShareUsd: 7.05, nextDate: '22 Dic 2026', yieldPct: 1.26 },
    { symbol: 'KO', qty: 50, annualPerShareUsd: 1.94, nextDate: '15 Dic 2026', yieldPct: 3.13 },
    { symbol: 'AAPL', qty: 15, annualPerShareUsd: 1.04, nextDate: '14 Nov 2026', yieldPct: 0.46 },
    { symbol: 'MSFT', qty: 8, annualPerShareUsd: 3.32, nextDate: '12 Dic 2026', yieldPct: 0.79 },
] as const

export interface DemoTradingTrade {
    id: string
    date: string
    symbol: string
    logoType: DemoLogoKind
    side: 'LONG' | 'SHORT'
    setup: string
    rMultiple: number
    pnlUsd: number
    equityAfterUsd: number
    followedPlan: boolean
}

export const DEMO_TRADING_TRADES: DemoTradingTrade[] = [
    { id: 'tr-1', date: '04/09/2026', symbol: 'SPY', logoType: 'STOCK', side: 'LONG', setup: 'Pullback EMA20', rMultiple: 1.8, pnlUsd: 360, equityAfterUsd: 360, followedPlan: true },
    { id: 'tr-2', date: '12/09/2026', symbol: 'BTC', logoType: 'CRYPTO', side: 'LONG', setup: 'Ruptura rango', rMultiple: 2.4, pnlUsd: 540, equityAfterUsd: 900, followedPlan: true },
    { id: 'tr-3', date: '19/09/2026', symbol: 'NVDA', logoType: 'STOCK', side: 'LONG', setup: 'FOMO balance', rMultiple: -1.3, pnlUsd: -310, equityAfterUsd: 590, followedPlan: false },
    { id: 'tr-4', date: '26/09/2026', symbol: 'AL30', logoType: 'BOND', side: 'LONG', setup: 'Carry cupón', rMultiple: 1.4, pnlUsd: 290, equityAfterUsd: 880, followedPlan: true },
    { id: 'tr-5', date: '03/10/2026', symbol: 'ETH', logoType: 'CRYPTO', side: 'SHORT', setup: 'Rechazo resistencia', rMultiple: 1.9, pnlUsd: 415, equityAfterUsd: 1295, followedPlan: true },
    { id: 'tr-6', date: '11/10/2026', symbol: 'MELI', logoType: 'STOCK', side: 'LONG', setup: 'Sobreextensión', rMultiple: -0.9, pnlUsd: -195, equityAfterUsd: 1100, followedPlan: false },
    { id: 'tr-7', date: '19/10/2026', symbol: 'GD30', logoType: 'BOND', side: 'LONG', setup: 'Compresión paridad', rMultiple: 1.6, pnlUsd: 350, equityAfterUsd: 1450, followedPlan: true },
    { id: 'tr-8', date: '28/10/2026', symbol: 'SOL', logoType: 'CRYPTO', side: 'LONG', setup: 'Ruptura soporte', rMultiple: 2.1, pnlUsd: 465, equityAfterUsd: 1915, followedPlan: true },
]

export interface ShockInputs {
    cedearsPct: number
    bondsPct: number
    cryptoPct: number
    mepDevalPct: number
}

export interface ValuedDemoPosition extends DemoPositionSeed {
    effectivePriceUsd: number
    valueUsd: number
    costUsd: number
    plUsd: number
    plPct: number
    weightPct: number
}

export function computeDemoPortfolio(positions: DemoPositionSeed[], shocks: ShockInputs) {
    const mepMultiplier = new Decimal(1).plus(new Decimal(shocks.mepDevalPct).div(100))
    const effectiveMepRate = new Decimal(DEMO_MEP_RATE).times(mepMultiplier).toDecimalPlaces(0).toNumber()

    const rows = positions.map((p) => {
        const basePrice = new Decimal(p.currentPriceUsd)
        let effectivePrice = basePrice

        if (p.assetClass === 'CEDEAR') {
            effectivePrice = Decimal.max(
                new Decimal(0.01),
                basePrice.times(new Decimal(1).plus(new Decimal(shocks.cedearsPct).div(100))),
            )
        } else if (p.assetClass === 'BOND') {
            effectivePrice = Decimal.max(
                new Decimal(0.01),
                basePrice.times(new Decimal(1).plus(new Decimal(shocks.bondsPct).div(100))),
            )
        } else if (p.assetClass === 'CRYPTO' && p.symbol !== 'USDT') {
            effectivePrice = Decimal.max(
                new Decimal(0.01),
                basePrice.times(new Decimal(1).plus(new Decimal(shocks.cryptoPct).div(100))),
            )
        } else if (p.isArsDenominated) {
            // Si el dólar MEP sube +X%, la liquidez en pesos vale menos medida en USD
            effectivePrice = Decimal.max(new Decimal(0.01), basePrice.div(mepMultiplier))
        }

        const qty = new Decimal(p.quantity)
        const valUsd = effectivePrice.times(qty)
        const costUsd = new Decimal(p.averageCostUsd).times(qty)
        const plUsd = valUsd.minus(costUsd)
        const plPct = costUsd.gt(0) ? plUsd.div(costUsd).times(100) : new Decimal(0)

        return {
            ...p,
            effectivePriceUsd: effectivePrice.toDecimalPlaces(4).toNumber(),
            valueUsd: valUsd.toDecimalPlaces(2).toNumber(),
            costUsd: costUsd.toDecimalPlaces(2).toNumber(),
            plUsd: plUsd.toDecimalPlaces(2).toNumber(),
            plPct: plPct.toDecimalPlaces(1).toNumber(),
            weightPct: 0,
        }
    })

    const totalValue = rows.reduce((acc, r) => acc.plus(r.valueUsd), new Decimal(0))
    const totalCost = rows.reduce((acc, r) => acc.plus(r.costUsd), new Decimal(0))

    const withWeights: ValuedDemoPosition[] = rows
        .map((r) => ({
            ...r,
            weightPct: totalValue.gt(0)
                ? new Decimal(r.valueUsd).div(totalValue).times(100).toDecimalPlaces(1).toNumber()
                : 0,
        }))
        .sort((a, b) => b.valueUsd - a.valueUsd)

    const globalPl = totalValue.minus(totalCost)
    const globalRoi = totalCost.gt(0) ? globalPl.div(totalCost).times(100) : new Decimal(0)

    return {
        netWorthUsd: totalValue.toDecimalPlaces(0).toNumber(),
        totalCostUsd: totalCost.toDecimalPlaces(0).toNumber(),
        globalPlUsd: globalPl.toDecimalPlaces(0).toNumber(),
        globalRoiPct: globalRoi.toDecimalPlaces(1).toNumber(),
        effectiveMepRate,
        rows: withWeights,
    }
}

export function formatSignedPct(value: number): string {
    const abs = Math.abs(value).toLocaleString('es-AR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    })
    if (value > 0) return `+${abs}%`
    if (value < 0) return `−${abs}%`
    return `0,0%`
}

export interface DemoNewsArticle {
    id: string
    title: string
    summary: string
    takeaways: string[]
    publisher: string
    isTrusted: boolean
    publishedAgo: string
    isFresh: boolean
    category: 'Mercado Global' | 'Argentina' | 'Cripto'
    relatedTickers: string[]
    logoType: DemoLogoKind
    impactNote: string
}

export const DEMO_NEWS: DemoNewsArticle[] = [
    {
        id: 'news-al30-parity',
        title: 'Bonos soberanos AL30 y GD30 comprimen paridad tras acumulación neta de reservas',
        summary: 'Los títulos en dólares bajo legislación local y Nueva York encabezaron las subas de la rueda porteña, reduciendo el spread de riesgo entre especies 2030 y extendiendo el interés institucional sobre cupones semestrales.',
        takeaways: [
            'La relación AL30D/GD30D se ubicó cerca de 0,97 con mayor demanda en plazos cortos.',
            'El volumen operado en MEP y cable mostró liquidez sostenida en rueda BYMA.',
            'El próximo servicio de amortización y renta sigue concentrado en julio.',
        ],
        publisher: 'El Cronista',
        isTrusted: true,
        publishedAgo: 'hace 22 min',
        isFresh: true,
        category: 'Argentina',
        relatedTickers: ['AL30', 'GD30'],
        logoType: 'BOND',
        impactNote: 'Tu cartera mantiene 25% de exposición entre AL30 y GD30 bajo una tesis activa de carry en dólares.',
    },
    {
        id: 'news-nvda-capex',
        title: 'Empresas de nube sostienen presupuesto récord en infraestructura de cómputo para 2027',
        summary: 'Nuevas estimaciones trimestrales confirman que los principales proveedores cloud mantendrán el ritmo de gasto en aceleradores de datos, reabriendo el debate sobre márgenes y múltiplos de valuación en semiconductores.',
        takeaways: [
            'El capex combinado del sector crece por encima del consenso previo de analistas.',
            'El mercado exige aceleración de ingresos recurrentes para validar valuaciones actuales.',
            'La volatilidad post-balance sigue siendo el principal riesgo de entradas tardías.',
        ],
        publisher: 'Bloomberg',
        isTrusted: true,
        publishedAgo: 'hace 41 min',
        isFresh: true,
        category: 'Mercado Global',
        relatedTickers: ['NVDA', 'SPY'],
        logoType: 'STOCK',
        impactNote: 'NVDA figura en tu bitácora como tesis invalidada por FOMO (−12,1%); la noticia refuerza el ruido de corto plazo.',
    },
    {
        id: 'news-btc-etf',
        title: 'Flujos netos hacia ETFs spot de Bitcoin superan US$ 480 millones en la semana',
        summary: 'La demanda institucional regulada volvió a absorber oferta disponible mientras el interés abierto en derivados se mantiene contenido frente a ciclos anteriores.',
        takeaways: [
            'Los vehículos spot continúan concentrando la mayor parte del volumen institucional.',
            'La dominancia relativa de BTC se mantiene estable sin rotación abrupta.',
            'El control de ponderación evita sobreexposición ante correcciones rápidas.',
        ],
        publisher: 'Reuters',
        isTrusted: true,
        publishedAgo: 'hace 1 h',
        isFresh: false,
        category: 'Cripto',
        relatedTickers: ['BTC'],
        logoType: 'CRYPTO',
        impactNote: 'Tu exposición cripto combinada (BTC + USDT) alcanza exactamente el tope del 15% definido en la tesis #098.',
    },
    {
        id: 'news-mep-ccl',
        title: 'Brecha entre Dólar CCL, MEP y Oficial se estabiliza debajo del 16% en la plaza local',
        summary: 'La menor presión cambiaria redujo el premio implícito promedio en los CEDEARs más negociados, acercando las cotizaciones locales a sus paridades teóricas de NYSE.',
        takeaways: [
            'El CCL implícito promedio en CEDEARs líderes opera en línea con bonos de referencia.',
            'Menor dispersión cambiaria facilita arbitrajes y rebalanceos en pesos y dólares.',
            'La liquidez en FCI T+0 conserva rendimiento neto acotado frente a tasas en USD.',
        ],
        publisher: 'Ámbito Financiero',
        isTrusted: true,
        publishedAgo: 'hace 2 h',
        isFresh: false,
        category: 'Argentina',
        relatedTickers: ['SPY', 'KO', 'AL30'],
        logoType: 'BOND',
        impactNote: 'Con brecha acotada, la liquidez en ARS (5,3%) pierde menos frente a un salto abrupto del dólar financiero.',
    },
    {
        id: 'news-spy-breadth',
        title: 'El S&P 500 amplía participación sectorial fuera de mega-caps tecnológicas',
        summary: 'Sectores defensivos, consumo básico e industria acompañaron el avance semanal del índice, reduciendo la dependencia exclusiva de las cinco mayores ponderaciones.',
        takeaways: [
            'El S&P 500 Equal Weight recortó parte del rezago acumulado en el trimestre.',
            'Resultados corporativos muestran resiliencia en márgenes operativos.',
            'Los aportes periódicos al índice capturan la rotación sectorial sin timing discrecional.',
        ],
        publisher: 'Financial Times',
        isTrusted: true,
        publishedAgo: 'hace 3 h',
        isFresh: false,
        category: 'Mercado Global',
        relatedTickers: ['SPY', 'KO'],
        logoType: 'STOCK',
        impactNote: 'Tu núcleo en SPY (19,6% de la cartera) sigue dentro de la regla de aporte periódico en #091.',
    },
    {
        id: 'news-ko-dividend',
        title: 'Consumo defensivo consolida flujo de dividendos en dólares ante cautela sobre tasas de interés',
        summary: 'Compañías globales de consumo masivo sostienen guía anual de caja libre y pagan dividendos trimestrales consistentes, funcionando como ancla de baja beta dentro de portafolios mixtos.',
        takeaways: [
            'KO mantiene un rendimiento anual por dividendo superior al 3% en moneda dura.',
            'Beta histórica baja amortigua episodios de volatilidad en crecimiento.',
            'Acredita renta en USD directamente vía tenencia en CEDEAR.',
        ],
        publisher: 'WSJ',
        isTrusted: true,
        publishedAgo: 'hace 5 h',
        isFresh: false,
        category: 'Mercado Global',
        relatedTickers: ['KO', 'SPY'],
        logoType: 'STOCK',
        impactNote: 'KO aporta US$ 97 anuales estimados en dividendos con baja correlación respecto a cripto y bonos AR.',
    },
    {
        id: 'news-rumor-crypto',
        title: 'Debate en foros sobre posible rotación de mineros tras ajuste de dificultad en red Bitcoin',
        summary: 'Analistas de comunidad señalan movimientos puntuales desde billeteras de minería hacia exchanges minoristas sin confirmación de impacto sostenido en liquidez spot.',
        takeaways: [
            'Flujos on-chain puntuales suelen generar volatilidad intradiaria de corto plazo.',
            'Fuente comunitaria no auditada: contrastar siempre contra métricas de riesgo.',
        ],
        publisher: 'CriptoNoticias',
        isTrusted: false,
        publishedAgo: 'hace 6 h',
        isFresh: false,
        category: 'Cripto',
        relatedTickers: ['BTC'],
        logoType: 'CRYPTO',
        impactNote: 'Fuente externa no verificada; podés ocultarla activando el filtro "Verificadas".',
    },
    {
        id: 'news-cedear-vol',
        title: 'Aumenta la operatoria minorista de CEDEARs durante ruedas con feriado en Estados Unidos',
        summary: 'Cuando Wall Street permanece cerrado, los precios en pesos pueden alejarse transitoriamente del tipo de cambio implícito teórico generando primas momentáneas.',
        takeaways: [
            'Operar CEDEARs sin referencia en vivo del subyacente eleva el costo de entrada.',
            'La calculadora de arbitraje detecta desvíos mayores al 1,5% frente al CCL.',
        ],
        publisher: 'La Nación',
        isTrusted: true,
        publishedAgo: 'hace 8 h',
        isFresh: false,
        category: 'Argentina',
        relatedTickers: ['SPY', 'NVDA', 'KO'],
        logoType: 'STOCK',
        impactNote: 'Revisá siempre el CCL implícito en Deep Argentina antes de arbitrar en ruedas locales aisladas.',
    },
    {
        id: 'news-blog-ai',
        title: 'Recopilación semanal de múltiplos y expectativas de cierre trimestral en tecnología',
        summary: 'Nota de opinión de blog financiero repasando múltiplos forward y escenarios especulativos para empresas de semiconductores y software.',
        takeaways: [
            'Contenido de opinión agregada sin verificación institucional primaria.',
            'Útil solo como contexto, no como disparador de tesis.',
        ],
        publisher: 'MarketBlog',
        isTrusted: false,
        publishedAgo: 'hace 11 h',
        isFresh: false,
        category: 'Mercado Global',
        relatedTickers: ['NVDA'],
        logoType: 'STOCK',
        impactNote: 'Fuente no verificada; ocultable mediante el filtro "Verificadas".',
    },
    {
        id: 'news-gd30-flow',
        title: 'Fondos globales evalúan duración media en deuda soberana emergente de alto rendimiento',
        summary: 'Gestores internacionales siguen comparando curvas de bonos latinoamericanos donde la renta fija argentina Ley NY ofrece convexidad superior ante escenarios de compresión.',
        takeaways: [
            'GD30D preserva diferencia por legislación frente a AL30D en tramos de estrés.',
            'La diversificación entre ley local y NY equilibra riesgo jurisdiccional.',
        ],
        publisher: 'Reuters',
        isTrusted: true,
        publishedAgo: 'hace 14 h',
        isFresh: false,
        category: 'Argentina',
        relatedTickers: ['GD30', 'AL30'],
        logoType: 'BOND',
        impactNote: 'Tu posición combina AL30 y GD30 equilibrando liquidez local y cobertura Ley Nueva York.',
    },
]
