import { useState, useEffect, useMemo } from 'react'
import { processPortfolio, normalizeToUSD } from '@/lib/finance'

interface UsePortfolioVariationsProps {
    transactions: any[]
    exchangeRates: Record<string, number>
    dolarRates: Record<string, any>
    liveNetWorth: number // Already in selected currency
    currency: 'USD' | 'ARS'
    preferredFx?: string
    isPro?: boolean
}

export type VariationPeriod = '1D' | '7D' | '1M'

export interface VariationData {
    period: VariationPeriod
    value: number // in selected currency
    pct: number
    isActive: boolean
}

export function usePortfolioVariations({
    transactions,
    exchangeRates,
    dolarRates,
    liveNetWorth,
    currency,
    preferredFx = 'mep',
    isPro = false
}: UsePortfolioVariationsProps) {
    const [variations, setVariations] = useState<Record<VariationPeriod, VariationData | null>>({
        '1D': null,
        '7D': null,
        '1M': null
    })
    const [isLoading, setIsLoading] = useState(true)

    // Calculate conversion rate to selected currency (USD -> Currency)
    const rateToCurrency = useMemo(() => {
        if (currency === 'USD') return 1;
        const FX_RATE_MAP: Record<string, number> = {
            blue: dolarRates?.blue?.venta || 1250,
            mep: dolarRates?.bolsa?.venta || dolarRates?.contadoconliqui?.venta || 1250,
            ccl: dolarRates?.contadoconliqui?.venta || dolarRates?.bolsa?.venta || 1250,
            oficial: dolarRates?.oficial?.venta || 1000,
            cripto: dolarRates?.cripto?.venta || 1300,
        }
        return FX_RATE_MAP[preferredFx] ?? FX_RATE_MAP.mep;
    }, [currency, dolarRates, preferredFx]);

    // Calculate live net worth in base USD to isolate asset performance
    const liveNetWorthUSD = currency === 'USD' ? liveNetWorth : liveNetWorth / rateToCurrency;

    useEffect(() => {
        let isMounted = true

        async function fetchAndCalculate() {
            if (!isPro || !transactions || transactions.length === 0) {
                if (isMounted) setIsLoading(false)
                return
            }

            // Find first transaction date
            const sortedTx = [...transactions].sort((a, b) => new Date(a.executed_at).getTime() - new Date(b.executed_at).getTime())
            const firstTxDate = new Date(sortedTx[0].executed_at).getTime()
            const now = Date.now()
            const DAY_MS = 24 * 60 * 60 * 1000

            const ageInDays = (now - firstTxDate) / DAY_MS

            const periodsToFetch = []
            if (ageInDays >= 1) periodsToFetch.push(1)
            if (ageInDays >= 7) periodsToFetch.push(7)
            if (ageInDays >= 30) periodsToFetch.push(30)

            if (periodsToFetch.length === 0) {
                if (isMounted) setIsLoading(false)
                return
            }

            // Get all unique symbols
            const symbols = Array.from(new Set(transactions.map(t => (t.asset_symbol || t.symbol || '').toUpperCase().trim())))
                .filter(s => s && s !== 'CASH' && s !== 'USD' && s !== 'ARS' && s !== '_HIST_PROFIT_')

            try {
                let historicalPrices: Record<string, Record<number, number>> = {}
                
                if (symbols.length > 0) {
                    const res = await fetch('/api/analytics/historical-prices', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ symbols, daysOffsets: periodsToFetch })
                    })
                    
                    if (res.ok) {
                        historicalPrices = await res.json()
                    }
                }

                // Calculate variations for each valid period
                const newVariations: Record<VariationPeriod, VariationData | null> = { '1D': null, '7D': null, '1M': null }

                for (const offset of periodsToFetch) {
                    const cutoffTime = now - (offset * DAY_MS)
                    
                    // 1. Transactions up to cutoff
                    const txUpToCutoff = sortedTx.filter(t => new Date(t.executed_at).getTime() <= cutoffTime)
                    
                    if (txUpToCutoff.length === 0) continue

                    // 2. Reconstruct portfolio at cutoff
                    const portAtCutoff = processPortfolio(txUpToCutoff, exchangeRates)
                    
                    // 3. Calculate portfolio value at cutoff in USD
                    let valueAtCutoffUSD = 0
                    
                    for (const pos of portAtCutoff) {
                        if (pos.symbol === '_HIST_PROFIT_') {
                            continue;
                        } else if (pos.symbol === 'CASH' || pos.type === 'FIAT') {
                            valueAtCutoffUSD += typeof pos.quantity === 'number' ? pos.quantity : pos.quantity.toNumber()
                        } else {
                            const qty = typeof pos.quantity === 'number' ? pos.quantity : pos.quantity.toNumber()
                            const priceAtCutoff = historicalPrices[pos.symbol]?.[offset] || 0
                            
                            // For leveraged shorts, the historical value calculation is complex.
                            // We will approximate the pure notional value change for simplicity, 
                            // or just use the asset value directly.
                            // If it's a short, value = margin + (entry - current) * qty
                            if (pos.isShort) {
                                const totalCost = typeof pos.totalCost === 'number' ? pos.totalCost : pos.totalCost.toNumber()
                                const avgCost = qty === 0 ? 0 : totalCost / qty
                                const leverage = pos.leverage || 1
                                const margin = Math.abs(totalCost) / leverage
                                const pnl = Math.abs(totalCost) - Math.abs(qty * priceAtCutoff) // simplified short pnl
                                valueAtCutoffUSD += Math.max(0, margin + pnl)
                            } else {
                                // Long position
                                const leverage = pos.leverage || 1
                                if (leverage > 1) {
                                    const totalCost = typeof pos.totalCost === 'number' ? pos.totalCost : pos.totalCost.toNumber()
                                    const margin = Math.abs(totalCost) / leverage
                                    const pnl = (qty * priceAtCutoff) - Math.abs(totalCost)
                                    valueAtCutoffUSD += Math.max(0, margin + pnl)
                                } else {
                                    valueAtCutoffUSD += qty * priceAtCutoff
                                }
                            }
                        }
                    }

                    // 4. Calculate net cash flows between cutoff and now in USD
                    const txAfterCutoff = sortedTx.filter(t => new Date(t.executed_at).getTime() > cutoffTime)
                    let netFlowsUSD = 0
                    
                    for (const tx of txAfterCutoff) {
                        const type = (tx.transaction_type || tx.type || '').toUpperCase()
                        if (['DEPOSIT', 'TRANSFER_IN'].includes(type)) {
                            const val = normalizeToUSD(tx.quantity, tx.currency || 'USD', exchangeRates)
                            netFlowsUSD += typeof val === 'number' ? val : val.toNumber()
                        } else if (['WITHDRAWAL', 'TRANSFER_OUT'].includes(type)) {
                            const val = normalizeToUSD(tx.quantity, tx.currency || 'USD', exchangeRates)
                            netFlowsUSD -= typeof val === 'number' ? val : val.toNumber()
                        } else if (type === 'ADJUSTMENT' && tx.deduct_from_cash) {
                            // Adjustment adding to balance is a cash flow
                            const val = normalizeToUSD(tx.quantity, tx.currency || 'USD', exchangeRates)
                            netFlowsUSD += typeof val === 'number' ? val : val.toNumber()
                        }
                    }

                    // 5. Calculate variation
                    // Variation = LiveNetWorthUSD - ValueAtCutoffUSD - NetFlowsUSD
                    // If the user's LiveNetWorth is 0, or ValueAtCutoff is 0, we handle it gracefully.
                    if (valueAtCutoffUSD > 0 || netFlowsUSD > 0) {
                        const baseForPct = valueAtCutoffUSD > 0 ? valueAtCutoffUSD : netFlowsUSD;
                        const variationUSD = liveNetWorthUSD - valueAtCutoffUSD - netFlowsUSD
                        const variationPct = baseForPct === 0 ? 0 : (variationUSD / baseForPct) * 100

                        const periodKey = offset === 1 ? '1D' : offset === 7 ? '7D' : '1M'
                        newVariations[periodKey] = {
                            period: periodKey,
                            value: variationUSD * rateToCurrency, // Convert variation to target currency
                            pct: variationPct,
                            isActive: true
                        }
                    }
                }

                if (isMounted) {
                    setVariations(newVariations)
                    setIsLoading(false)
                }

            } catch (err) {
                console.error("Failed to calculate portfolio variations", err)
                if (isMounted) setIsLoading(false)
            }
        }

        fetchAndCalculate()

        return () => { isMounted = false }
    }, [transactions, exchangeRates, liveNetWorthUSD, rateToCurrency, isPro])

    return { variations, isLoading }
}
