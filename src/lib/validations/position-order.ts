import { z } from 'zod'

export const POSITION_ORDER_KINDS = ['TAKE_PROFIT', 'STOP_LOSS'] as const
export const POSITION_ORDER_STATUSES = ['PENDING', 'TRIGGERED', 'CANCELLED', 'FAILED'] as const

export type PositionOrderKind = (typeof POSITION_ORDER_KINDS)[number]
export type PositionOrderStatus = (typeof POSITION_ORDER_STATUSES)[number]

export const positionOrderLevelSchema = z.object({
    kind: z.enum(POSITION_ORDER_KINDS),
    trigger_price: z.number().positive('Precio de disparo debe ser > 0'),
    close_percentage: z.number().min(1, 'Mín 1%').max(100, 'Máx 100%'),
    label: z.string().max(40).optional(),
})

export const createPositionOrdersSchema = z.object({
    portfolio_id: z.string().uuid(),
    asset_symbol: z.string().min(1).transform(v => v.toUpperCase()),
    asset_type: z.enum(['CRYPTO', 'STOCK', 'FIAT', 'BOND', 'FUND']),
    is_short: z.boolean().default(false),
    entry_price: z.number().positive('Precio de entrada inválido'),
    source_transaction_id: z.string().uuid().optional(),
    levels: z.array(positionOrderLevelSchema).min(1, 'Al menos una orden'),
}).superRefine((data, ctx) => {
    const tps = data.levels.filter(l => l.kind === 'TAKE_PROFIT')
    const sls = data.levels.filter(l => l.kind === 'STOP_LOSS')

    const tpPct = tps.reduce((s, l) => s + l.close_percentage, 0)
    if (tpPct > 100) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels'], message: `Suma de % TP excede 100% (${tpPct}%)` })
    }
    const slPct = sls.reduce((s, l) => s + l.close_percentage, 0)
    if (slPct > 100) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels'], message: `Suma de % SL excede 100% (${slPct}%)` })
    }

    // Direccionalidad: para long, TP > entrada y SL < entrada. Para short, invertido.
    data.levels.forEach((lvl, idx) => {
        if (data.is_short) {
            if (lvl.kind === 'TAKE_PROFIT' && lvl.trigger_price >= data.entry_price) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels', idx, 'trigger_price'], message: 'En short, TP debe estar POR DEBAJO del precio de entrada' })
            }
            if (lvl.kind === 'STOP_LOSS' && lvl.trigger_price <= data.entry_price) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels', idx, 'trigger_price'], message: 'En short, SL debe estar POR ENCIMA del precio de entrada' })
            }
        } else {
            if (lvl.kind === 'TAKE_PROFIT' && lvl.trigger_price <= data.entry_price) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels', idx, 'trigger_price'], message: 'En long, TP debe estar POR ENCIMA del precio de entrada' })
            }
            if (lvl.kind === 'STOP_LOSS' && lvl.trigger_price >= data.entry_price) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['levels', idx, 'trigger_price'], message: 'En long, SL debe estar POR DEBAJO del precio de entrada' })
            }
        }
    })
})

export type CreatePositionOrdersInput = z.infer<typeof createPositionOrdersSchema>
export type PositionOrderLevelInput = z.infer<typeof positionOrderLevelSchema>

/**
 * Decide si una orden PENDING ya debe disparar según el último precio.
 * Para LONG:  TP dispara si price >= trigger, SL si price <= trigger.
 * Para SHORT: TP dispara si price <= trigger, SL si price >= trigger.
 */
export function shouldTriggerOrder(params: {
    kind: PositionOrderKind
    is_short: boolean
    trigger_price: number
    current_price: number
}): boolean {
    const { kind, is_short, trigger_price, current_price } = params
    if (!Number.isFinite(current_price) || current_price <= 0) return false
    if (is_short) {
        return kind === 'TAKE_PROFIT' ? current_price <= trigger_price : current_price >= trigger_price
    }
    return kind === 'TAKE_PROFIT' ? current_price >= trigger_price : current_price <= trigger_price
}
