import {
    DEMO_LEAKS,
    DEMO_NEWS,
    DEMO_POSITIONS,
    DEMO_THESES,
    DEMO_TRANSACTIONS,
    type DemoNewsArticle,
    type DemoPositionSeed,
    type DemoThesis,
    type DemoTransaction,
} from './demo-data'

export type DemoStressMode = 'demo' | 'worst' | 'empty' | 'one' | 'huge'

export interface DemoLeakSeed {
    desc: string
    monthlyUsd: number
    level: string
}

export interface DashStressDataset {
    positions: DemoPositionSeed[]
    theses: DemoThesis[]
    transactions: DemoTransaction[]
    leaks: DemoLeakSeed[]
    news: DemoNewsArticle[]
}

export const WORST_POSITIONS: DemoPositionSeed[] = [
    {
        symbol: 'WIG-POL-2030',
        name: 'Aleksandra Wiśniewska-Kowalczyk (ETF Multi-Regional Europa Oriental)',
        assetClass: 'CEDEAR',
        logoType: 'STOCK',
        broker: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        quantity: 24500,
        averageCostUsd: 412.5,
        currentPriceUsd: 604.25,
        thesisId: 'w-thesis-1',
    },
    {
        symbol: 'ĐẶNG-VN30',
        name: 'Đặng Thị Ngọc Hân — Bono Soberano de Duración Extendida',
        assetClass: 'BOND',
        logoType: 'BOND',
        broker: 'Superintendencia_Custodia_Internacional_Latam_Holdings',
        quantity: 120000,
        averageCostUsd: 0.92,
        currentPriceUsd: 0.015,
        thesisId: 'w-thesis-2',
    },
    {
        symbol: 'J',
        name: 'J (王秀英 / نور الهدى عبد الرحمن)',
        assetClass: 'CRYPTO',
        logoType: 'CRYPTO',
        broker: 'a@b.test',
        quantity: 1,
        averageCostUsd: 1,
        currentPriceUsd: 42.5,
    },
    {
        symbol: 'ARS-LIQ-XXL',
        name: 'Benachrichtigungseinstellungen — <script>alert(1)</script> **Reserva**',
        assetClass: 'FIAT',
        logoType: 'FIAT',
        broker: 'ops@sub.department.region.example.test',
        quantity: 98500000,
        averageCostUsd: 0.00084,
        currentPriceUsd: 0.00084,
        isArsDenominated: true,
        thesisId: 'w-thesis-3',
    },
    {
        symbol: '🦊FOX',
        name: '🦊 Fox — Christopher Alexander Montgomery III Capital Partners',
        assetClass: 'CEDEAR',
        logoType: 'FUND',
        broker: 'https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a',
        quantity: 12.3456,
        averageCostUsd: 120,
        currentPriceUsd: 185.75,
    },
    {
        symbol: '👩🏽‍💻PRI',
        name: '👩🏽‍💻 Priya — Paramètres de confidentialité et de sécurité Global Fund',
        assetClass: 'CEDEAR',
        logoType: 'STOCK',
        broker: 'first.last+billing-notifications@example.com',
        quantity: 4,
        averageCostUsd: 310,
        currentPriceUsd: 295.4,
    },
    {
        symbol: 'ÓLAFUR-AR',
        name: "Seán O'Brien-Ó Súilleabháin / Ólafur Darri Ólafsson — Bono 2038",
        assetClass: 'BOND',
        logoType: 'BOND',
        broker: 'Balanz Institutional Desk Multi-Jurisdicción',
        quantity: 35000,
        averageCostUsd: 0.41,
        currentPriceUsd: 0.67,
    },
    {
        symbol: '   ',
        name: 'Untitled',
        assetClass: 'FIAT',
        logoType: 'FIAT',
        broker: '  Sam   Lee ',
        quantity: 1,
        averageCostUsd: 1,
        currentPriceUsd: 1,
    },
]

export const WORST_THESES: DemoThesis[] = [
    {
        id: 'w-thesis-1',
        reg: '#10042-EXTENDED-AUDIT-ID',
        symbol: 'WIG-POL-2030',
        assetName: 'Aleksandra Wiśniewska-Kowalczyk (ETF Multi-Regional Europa Oriental)',
        logoType: 'STOCK',
        operation: '24.500 VN, Rebalanceo institucional vía bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        date: '1970-01-01',
        status: 'ACTIVA',
        pnlPct: 46.5,
        quote:
            'Tesis extensa de estrés con 1.050+ caracteres para comprobar truncado, line-clamp, salto de línea y desbordes en tarjetas y modales: ' +
            'Consolidamos exposición en renta variable de Europa Oriental y CEDEARs líquidos sin depender de un único tipo de cambio implícito. ' +
            'La posición inicial de Aleksandra Wiśniewska-Kowalczyk se ejecutó en tramos escalonados contra flujo en dólares MEP y cable CCL, ' +
            'manteniendo cobertura estricta frente a saltos de brecha y asegurando que cada evento de cupón o dividendo quede documentado con criterios objetivos de salida. ' +
            'En caso de compresión acelerada de márgenes o ampliación de spread soberano por encima de 950 puntos básicos, el protocolo reduce automáticamente un tercio del tamaño nominal y rota hacia liquidez de corto plazo <script>alert(1)</script> &amp; **Control** sin intervención discrecional ni apalancamiento.',
        auditNote: '',
        tags: [
            'design',
            'frontend',
            'q3',
            'urgent',
            'needs-review',
            'customer-feedback-from-enterprise-onboarding',
            'Benachrichtigungseinstellungen',
            'Soberano',
            'Renta Fija',
            'Cobertura',
            'Macro',
            'Tag-12',
        ],
    },
    {
        id: 'w-thesis-2',
        reg: '#2',
        symbol: 'ĐẶNG-VN30',
        assetName: 'Đặng Thị Ngọc Hân — Bono Soberano de Duración Extendida',
        logoType: 'BOND',
        operation: '120.000 VN, Compra escalonada',
        date: '2025-12-31T23:30:00-08:00',
        status: 'INVALIDADA',
        pnlPct: -98.4,
        quote: 'Đặng Thị Ngọc Hân — Entrada prematura sin confirmación de reservas netas; la paridad perforó el piso de invalidez.',
        auditNote: 'Invitation expired 12 days ago — Revisión urgente pendiente sobre bartholomew.fitzgerald@northwind-industries-holdings.example.com.',
        tags: ['Đặng', 'Diacritics', 'Stop-Loss-Missed'],
    },
    {
        id: 'w-thesis-3',
        reg: '#3',
        symbol: 'ARS-LIQ-XXL',
        assetName: 'Benachrichtigungseinstellungen — <script>alert(1)</script> **Reserva**',
        logoType: 'FIAT',
        operation: '98.500.000 ARS, Reserva T+0',
        date: '15/09/2026',
        status: 'EN_REVISION',
        pnlPct: 0,
        quote: 'Paramètres de confidentialité et de sécurité: liquidez transitoria a la espera de compresión de brecha.',
        auditNote: 'https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved',
        tags: ['Liquidez', 'Benachrichtigungseinstellungen'],
    },
]

export const WORST_TRANSACTIONS: DemoTransaction[] = [
    {
        id: 'wtx-1',
        symbol: 'WIG-POL-2030',
        logoType: 'STOCK',
        type: 'COMPRA',
        quantity: 24500,
        unitPriceUsd: 412.5,
        date: '2025-12-31',
        broker: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        hasThesis: true,
    },
    {
        id: 'wtx-2',
        symbol: 'ĐẶNG-VN30',
        logoType: 'BOND',
        type: 'VENTA',
        quantity: 120000,
        unitPriceUsd: 0.015,
        date: '1970-01-01',
        broker: 'Superintendencia_Custodia_Internacional_Latam_Holdings',
        hasThesis: true,
    },
    {
        id: 'wtx-3',
        symbol: '🦊FOX',
        logoType: 'FUND',
        type: 'COMPRA',
        quantity: 0.0001,
        unitPriceUsd: 123456.78,
        date: '12/09/2026',
        broker: '<script>alert(1)</script>',
        hasThesis: false,
    },
]

export const WORST_LEAKS: DemoLeakSeed[] = [
    {
        desc: 'Benachrichtigungseinstellungen-Infrastruktur — bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        monthlyUsd: 12450,
        level: 'Invitation expired 12 days ago',
    },
    { desc: 'Jo', monthlyUsd: 1, level: 'Evitable' },
    { desc: '<script>alert(1)</script> &amp; **Gasto** Đặng Thị Ngọc Hân', monthlyUsd: 420, level: 'Eliminable' },
]

export const WORST_NEWS: DemoNewsArticle[] = [
    {
        id: 'wnews-1',
        title:
            'Aleksandra Wiśniewska-Kowalczyk y Đặng Thị Ngọc Hân evalúan arbitraje en Benachrichtigungseinstellungen tras rotación de US$ 12.345.678,90 en Europa Oriental',
        summary:
            'Q3 Board Deck — FINAL (revised) v12 [approved by legal].pdf publicado en https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved sin espacios para validar el ajuste de línea en tarjetas de noticias y el lector modal.',
        takeaways: [
            'Paramètres de confidentialité et de sécurité: expansión de ~30% en traducciones sobre etiquetas fijas.',
            '<script>alert(1)</script> &amp; **Markdown** deben renderizarse como texto literal.',
            'نور الهدى عبد الرحمن — verificación de puntuación y direcciones mixtas.',
        ],
        publisher: 'bartholomew.fitzgerald@northwind-industries-holdings.example.com',
        isTrusted: true,
        publishedAgo: '1970-01-01',
        isFresh: true,
        category: 'Mercado Global',
        relatedTickers: ['WIG-POL-2030', 'ĐẶNG-VN30', 'J', 'ARS-LIQ-XXL', '🦊FOX', '👩🏽‍💻PRI', 'ÓLAFUR-AR'],
        logoType: 'STOCK',
        impactNote: 'Impacto extremo para verificar badges múltiples y URLs sin cortes en ArticleReaderModal.',
    },
    {
        id: 'wnews-2',
        title: '🦊 Fox & 👩🏽‍💻 Priya — Nota de muestra corta',
        summary: 'a@b.test',
        takeaways: ['1'],
        publisher: 'J',
        isTrusted: false,
        publishedAgo: 'just now',
        isFresh: false,
        category: 'Cripto',
        relatedTickers: ['🦊FOX', 'J'],
        logoType: 'CRYPTO',
        impactNote: 'Sin nota adicional.',
    },
]

function buildHugeDataset(): DashStressDataset {
    const classes: Array<DemoPositionSeed['assetClass']> = ['CEDEAR', 'BOND', 'CRYPTO', 'FIAT']
    const logos: Record<DemoPositionSeed['assetClass'], DemoPositionSeed['logoType']> = {
        CEDEAR: 'STOCK',
        BOND: 'BOND',
        CRYPTO: 'CRYPTO',
        FIAT: 'FIAT',
    }
    const brokers = ['Balanz', 'IOL', 'PPI', 'Binance', 'Bull Market']

    const positions: DemoPositionSeed[] = Array.from({ length: 1000 }, (_, i) => {
        const assetClass = classes[i % classes.length]
        const n = i + 1
        return {
            symbol: `A${String(n).padStart(4, '0')}`,
            name: `Instrumento Simulado ${n} (${assetClass})`,
            assetClass,
            logoType: logos[assetClass],
            broker: brokers[i % brokers.length],
            quantity: 10 + (i % 50),
            averageCostUsd: 25 + (i % 40),
            currentPriceUsd: 22 + ((i * 7) % 55),
            thesisId: i < 40 ? `ht-${i + 1}` : undefined,
        }
    })

    const theses: DemoThesis[] = Array.from({ length: 40 }, (_, i) => ({
        id: `ht-${i + 1}`,
        reg: `#${String(200 + i)}`,
        symbol: `A${String(i + 1).padStart(4, '0')}`,
        assetName: `Instrumento Simulado ${i + 1}`,
        logoType: logos[classes[i % classes.length]],
        operation: `${10 + (i % 50)} u., Compra escalonada`,
        date: '14/08/2026',
        status: i % 5 === 0 ? 'INVALIDADA' : i % 3 === 0 ? 'EN_REVISION' : 'ACTIVA',
        pnlPct: Number((((i % 20) - 6) * 2.1).toFixed(1)),
        quote: `Tesis de seguimiento #${200 + i} para validar rendimiento de renderizado con volumen elevado de tarjetas y filtros.`,
        auditNote: 'Registro generado para prueba de estrés de 1.000 posiciones.',
        tags: ['Estrés', classes[i % classes.length]],
    }))

    const transactions: DemoTransaction[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `htx-${i + 1}`,
        symbol: `A${String((i % 1000) + 1).padStart(4, '0')}`,
        logoType: logos[classes[i % classes.length]],
        type: i % 4 === 0 ? 'VENTA' : 'COMPRA',
        quantity: 5 + (i % 40),
        unitPriceUsd: 20 + (i % 60),
        date: '02/10/2026',
        broker: brokers[i % brokers.length],
        hasThesis: i % 3 !== 0,
    }))

    const leaks: DemoLeakSeed[] = DEMO_LEAKS.map((l) => ({ ...l }))
    const news: DemoNewsArticle[] = Array.from({ length: 60 }, (_, i) => ({
        ...DEMO_NEWS[i % DEMO_NEWS.length],
        id: `hnews-${i + 1}`,
        title: `[${i + 1}] ${DEMO_NEWS[i % DEMO_NEWS.length].title}`,
    }))

    return { positions, theses, transactions, leaks, news }
}

let cachedHugeDataset: DashStressDataset | null = null

export function getDashStressDataset(mode: DemoStressMode): DashStressDataset {
    if (mode === 'demo') {
        return {
            positions: DEMO_POSITIONS,
            theses: DEMO_THESES,
            transactions: DEMO_TRANSACTIONS,
            leaks: DEMO_LEAKS.map((l) => ({ ...l })),
            news: DEMO_NEWS,
        }
    }
    if (mode === 'worst') {
        return {
            positions: WORST_POSITIONS,
            theses: WORST_THESES,
            transactions: WORST_TRANSACTIONS,
            leaks: WORST_LEAKS,
            news: WORST_NEWS,
        }
    }
    if (mode === 'empty') {
        return {
            positions: [],
            theses: [],
            transactions: [],
            leaks: [],
            news: [],
        }
    }
    if (mode === 'one') {
        return {
            positions: [DEMO_POSITIONS[0]],
            theses: [DEMO_THESES[0]],
            transactions: [DEMO_TRANSACTIONS[0]],
            leaks: [{ ...DEMO_LEAKS[0] }],
            news: [DEMO_NEWS[0]],
        }
    }
    if (!cachedHugeDataset) {
        cachedHugeDataset = buildHugeDataset()
    }
    return cachedHugeDataset
}
