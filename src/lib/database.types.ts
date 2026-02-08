export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            portfolios: {
                Row: {
                    id: string
                    user_id: string
                    name: string
                    description: string | null
                    currency: string
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    name: string
                    description?: string | null
                    currency?: string
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    name?: string
                    description?: string | null
                    currency?: string
                    created_at?: string
                }
            }
            transactions: {
                Row: {
                    id: string
                    portfolio_id: string
                    user_id: string
                    asset_symbol: string
                    asset_type: 'CRYPTO' | 'STOCK' | 'FIAT'
                    transaction_type: 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL'
                    quantity: number
                    price_per_unit: number | null
                    currency: string
                    executed_at: string
                    created_at: string
                    notes: string | null
                }
                Insert: {
                    id?: string
                    portfolio_id: string
                    user_id: string
                    asset_symbol: string
                    asset_type: 'CRYPTO' | 'STOCK' | 'FIAT'
                    transaction_type: 'BUY' | 'SELL' | 'DIVIDEND' | 'DEPOSIT' | 'WITHDRAWAL'
                    quantity: number
                    price_per_unit?: number | null
                    currency?: string
                    executed_at?: string
                    created_at?: string
                    notes?: string | null
                }
                Update: {
                    id?: string
                    portfolio_id?: string
                    user_id?: string
                    asset_symbol?: string
                    // ... (updates are similar)
                }
            },
            investment_theses: {
                Row: {
                    id: string
                    transaction_id: string
                    strategy: string
                    horizon: string
                    conviction: number
                    thesis_notes: string
                    price_target: number | null
                    stop_loss: number | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    transaction_id: string
                    strategy: string
                    horizon: string
                    conviction: number
                    thesis_notes: string
                    price_target?: number | null
                    stop_loss?: number | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    transaction_id?: string
                    strategy?: string
                    horizon?: string
                    conviction?: number
                    thesis_notes?: string
                    price_target?: number | null
                    stop_loss?: number | null
                    created_at?: string
                }
            }
        }
    }
}
