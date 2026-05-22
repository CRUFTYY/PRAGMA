'use client'

import { useMemo, useEffect, useRef, useState, useCallback } from 'react'
import { useLivePrices } from '@/context/price-context'
import { getLivePnLCalculator, type LiveHolding, type LivePortfolioPnL } from '@/lib/live-pnl-calculator'
import { SerializedAssetPosition } from '@/lib/finance'

interface UseLivePnLOptions {
    /** Throttle interval in ms — default 1000 */
    throttleMs?: number
}

/**
 * useLivePortfolioPnL
 *
 * React hook that computes mark-to-market P&L by combining:
 * - Pre-computed portfolio positions (static cost basis from server)
 * - Live prices from LivePricesContext (tick-based)
 *
 * Throttled to 1 render/second to avoid jank from high-frequency ticks.
 * Isolated from RatesContext and SettingsContext to prevent cascade re-renders.
 */
export function useLivePortfolioPnL(
    positions: SerializedAssetPosition[],
    options: UseLivePnLOptions = {}
): LivePortfolioPnL | null {
    const { throttleMs = 1000 } = options
    const { prices } = useLivePrices()
    const calculatorRef = useRef(getLivePnLCalculator(throttleMs))
    const [result, setResult] = useState<LivePortfolioPnL | null>(null)
    const lastPriceKeyRef = useRef('')

    // Convert SerializedAssetPosition[] → LiveHolding[]
    const holdings = useMemo<LiveHolding[]>(() => {
        return positions
            .filter(p => p.quantity > 0 && p.symbol !== 'CASH' && p.symbol !== '_HIST_PROFIT_')
            .map(p => ({
                symbol: p.symbol,
                quantity: p.quantity,
                averageCostUSD: p.averageCost,
                type: p.type,
            }))
    }, [positions])

    const runCompute = useCallback(() => {
        if (holdings.length === 0) return
        const computed = calculatorRef.current.compute(holdings, prices)
        if (computed) setResult(computed)
    }, [holdings, prices])

    // Tick-based refresh: run compute whenever prices change
    useEffect(() => {
        // Deduplicate: only run if price values actually changed
        const priceKey = Object.entries(prices)
            .map(([k, v]) => `${k}:${v.toFixed(4)}`)
            .join('|')

        if (priceKey === lastPriceKeyRef.current) return
        lastPriceKeyRef.current = priceKey
        runCompute()
    }, [prices, runCompute])

    // Force compute on holdings change (portfolio update)
    useEffect(() => {
        if (holdings.length === 0) return
        const computed = calculatorRef.current.compute(holdings, prices, true)
        if (computed) setResult(computed)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [holdings])

    // Cleanup on unmount
    useEffect(() => {
        const calc = calculatorRef.current
        return () => { calc.reset() }
    }, [])

    return result
}
