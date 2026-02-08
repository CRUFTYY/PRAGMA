import { createClient } from '@/lib/supabase-server'
import { decrypt } from '@/lib/encryption'
import { NextResponse } from 'next/server'
import ccxt from 'ccxt'

export async function POST(request: Request) {
    const supabase = await createClient()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // 1. Get encrypted keys
        const { data: connection, error } = await supabase
            .from('exchange_connections')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('exchange', 'binance')
            .single()

        if (error || !connection) {
            return NextResponse.json({ error: 'No Binance connection found' }, { status: 404 })
        }

        // 2. Decrypt keys
        const apiKey = decrypt(connection.api_key_enc)
        const apiSecret = decrypt(connection.api_secret_enc)

        // 3. Initialize CCXT
        const exchange = new ccxt.binance({
            apiKey,
            secret: apiSecret,
            enableRateLimit: true,
        })

        // 4. Robust Symbol Discovery
        const balance = await exchange.fetchBalance()
        const nonZeroAssets = Object.keys(balance.total).filter(symbol => balance.total[symbol] > 0)

        console.log('[Binance Sync] User holds:', nonZeroAssets)

        const QUOTE_ASSETS = ['USDT', 'USDC', 'BUSD', 'DAI', 'ETH', 'BTC']
        const TOP_ASSETS = [
            'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'ADA', 'DOGE', 'AVAX', 'DOT', 'MATIC',
            'SHIB', 'LTC', 'TRX', 'UNI', 'LINK', 'ATOM', 'XLM', 'NEAR', 'ALGO', 'QNT'
        ]

        const symbolsSet = new Set<string>()

        // A. Add Top Assets pairs
        TOP_ASSETS.forEach(asset => {
            symbolsSet.add(`${asset}/USDT`)
            symbolsSet.add(`${asset}/BUSD`)
        })

        // B. Add pairs for held assets
        nonZeroAssets.forEach(asset => {
            if (QUOTE_ASSETS.includes(asset)) return
            QUOTE_ASSETS.forEach(quote => {
                symbolsSet.add(`${asset}/${quote}`)
            })
        })

        const symbolsToCheck = Array.from(symbolsSet)
        console.log(`[Binance Sync] Checking ${symbolsToCheck.length} symbols`)

        let allTrades: any[] = []

        // Load markets
        const markets = await exchange.loadMarkets()

        for (const symbol of symbolsToCheck) {
            if (!markets[symbol]) continue

            try {
                // Fetch last 500 trades per symbol
                const trades = await exchange.fetchMyTrades(symbol, undefined, 500)
                if (trades.length > 0) {
                    console.log(`[Binance Sync] Found ${trades.length} trades for ${symbol}`)
                    allTrades = [...allTrades, ...trades]
                }
            } catch (e) {
                // Ignore errors
            }
        }

        // 5. Process and Save Trades
        let newTransactions = 0
        const portfolioId = await getOrCreateDefaultPortfolio(supabase, session.user.id)

        for (const trade of allTrades) {
            // Check if exists
            const { data: existing } = await supabase
                .from('transactions')
                .select('id')
                .eq('external_id', trade.id)
                .eq('exchange', 'binance')
                .single()

            if (!existing) {
                const type = trade.side === 'buy' ? 'BUY' : 'SELL'
                const symbol = trade.symbol.split('/')[0]

                if (!trade.amount || !trade.price) continue;

                await supabase.from('transactions').insert({
                    user_id: session.user.id,
                    portfolio_id: portfolioId,
                    asset_symbol: symbol,
                    asset_type: 'CRYPTO',
                    transaction_type: type,
                    quantity: trade.amount,
                    price_per_unit: trade.price,
                    currency: 'USD',
                    executed_at: new Date(trade.timestamp).toISOString(),
                    external_id: trade.id,
                    exchange: 'binance',
                    notes: `Imported from Binance (${trade.symbol})`
                })
                newTransactions++
            }
        }

        // 6. BALANCE RECONCILIATION
        for (const asset of nonZeroAssets) {
            const actualQty = balance.total[asset]

            // Get net quantity from DB
            const { data: txs } = await supabase
                .from('transactions')
                .select('transaction_type, quantity')
                .eq('user_id', session.user.id)
                .eq('exchange', 'binance')
                .eq('asset_symbol', asset)

            let dbQty = 0
            if (txs) {
                txs.forEach((tx: any) => {
                    if (['BUY', 'DEPOSIT', 'ADJUSTMENT'].includes(tx.transaction_type)) {
                        dbQty += tx.quantity
                    } else if (['SELL', 'WITHDRAWAL'].includes(tx.transaction_type)) {
                        dbQty -= tx.quantity
                    }
                })
            }

            const diff = actualQty - dbQty

            // If diff is significant, insert adjustment
            if (Math.abs(diff) > 0.00000001) {
                console.log(`[Binance Sync] Reconciling ${asset}: Actual ${actualQty} vs DB ${dbQty}. Diff: ${diff}`)

                await supabase.from('transactions').insert({
                    user_id: session.user.id,
                    portfolio_id: portfolioId,
                    asset_symbol: asset,
                    asset_type: 'CRYPTO',
                    transaction_type: diff > 0 ? 'DEPOSIT' : 'WITHDRAWAL',
                    quantity: Math.abs(diff),
                    price_per_unit: 0, // Cost basis 0 for safety
                    currency: 'USD',
                    executed_at: new Date().toISOString(),
                    exchange: 'binance',
                    external_id: `adj-${Date.now()}-${asset}`,
                    notes: `Auto-Reconciliation: Binance Balance Correction`
                })
                newTransactions++
            }
        }

        // Update last sync
        await supabase
            .from('exchange_connections')
            .update({ last_sync_at: new Date().toISOString() })
            .eq('id', connection.id)

        return NextResponse.json({
            success: true,
            synced: newTransactions,
            message: `Sincronizados ${newTransactions} nuevos registros (incluyendo ajustes).`
        })

    } catch (e: any) {
        console.error('Sync error:', e)
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}

async function getOrCreateDefaultPortfolio(supabase: any, userId: string) {
    const { data: portfolios } = await supabase
        .from('portfolios')
        .select('id, name')
        .eq('user_id', userId)

    let target = portfolios.find((p: any) => p.name === 'Binance')

    if (!target) {
        const { data: newPortfolio, error } = await supabase
            .from('portfolios')
            .insert({
                user_id: userId,
                name: 'Binance',
                currency: 'USD',
                description: 'Auto-synced from Binance'
            })
            .select()
            .single()

        if (error) throw error
        target = newPortfolio
    }

    return target.id
}
