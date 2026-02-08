
export type InvestmentStrategy = 'VALUE' | 'GROWTH' | 'DIVIDEND' | 'SPECULATION' | 'HEDGE' | 'ARBITRAGE' | 'MOMENTUM';
export type TimeHorizon = 'SHORT_TERM' | 'MEDIUM_TERM' | 'LONG_TERM' | 'FOREVER';

export interface InvestmentThesis {
    id?: string;
    transaction_id?: string;
    strategy: InvestmentStrategy;
    horizon: TimeHorizon;
    conviction: number; // 1-10
    thesis_notes: string;
    price_target?: number;
    stop_loss?: number;
    created_at?: string;
}

export const STRATEGY_LABELS: Record<InvestmentStrategy, string> = {
    'VALUE': 'Value Investing (Subvaluado)',
    'GROWTH': 'Growth (Alto Crecimiento)',
    'DIVIDEND': 'Cash Flow (Dividendos)',
    'SPECULATION': 'Especulación / Trade',
    'HEDGE': 'Cobertura / Refugio',
    'ARBITRAGE': 'Arbitraje',
    'MOMENTUM': 'Momentum / Tendencia'
};

export const HORIZON_LABELS: Record<TimeHorizon, string> = {
    'SHORT_TERM': 'Corto Plazo (< 1 mes)',
    'MEDIUM_TERM': 'Mediano Plazo (1-12 meses)',
    'LONG_TERM': 'Largo Plazo (> 1 año)',
    'FOREVER': 'HODL / Para siempre'
};
