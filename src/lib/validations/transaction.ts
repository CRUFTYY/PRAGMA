import { z } from 'zod';

export const transactionSchema = z.object({
    portfolio_id: z.string().uuid(),
    asset_symbol: z.string().trim().min(1, "Ticker is required").max(24, "Ticker is too long").transform(val => val.toUpperCase()),
    asset_type: z.enum(['CRYPTO', 'STOCK', 'FIAT', 'BOND']),
    transaction_type: z.enum(['BUY', 'SELL', 'DIVIDEND', 'DEPOSIT', 'WITHDRAWAL', 'ADJUSTMENT', 'TRANSFER_OUT', 'TRANSFER_IN']),
    quantity: z.number().refine(val => val !== 0, "Quantity cannot be zero"),
    price_per_unit: z.number().nonnegative("Price cannot be negative").optional(),
    currency: z.string().default("USD"),
    executed_at: z.string().datetime(),
    notes: z.string().max(2000, "Notes too long").optional(),
    deduct_from_cash: z.boolean().default(true),
    is_short: z.boolean().default(false),
    leverage: z.number().min(1).max(125).optional(),
    liquidation_price: z.number().positive().optional(),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
