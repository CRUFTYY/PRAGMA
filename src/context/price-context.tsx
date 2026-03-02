'use client'

import React, { createContext, useContext, useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { fetchExchangeRates, fetchDolarRates, DEFAULT_RATES, type ExchangeRates, type DolarRate } from '@/lib/exchange'
import { persistPrivacyMode } from '@/app/actions'


// ─── SPLIT CONTEXTS ───────────────────────────────────────────
// Fast-changing: live prices (WebSocket, flushed every 1s)
// Slow-changing: exchange/dolar rates (API, every 30min)
// User-driven:  privacy mode, connection status (rare changes)

export type ExtendedPriceData = {
    regularMarketPrice?: number;
    regularMarketChange?: number;
    regularMarketChangePercent?: number;
    preMarketPrice?: number;
    preMarketChange?: number;
    preMarketChangePercent?: number;
    postMarketPrice?: number;
    postMarketChange?: number;
    postMarketChangePercent?: number;
    marketState?: string;
}

type LivePricesContextType = {
    prices: Record<string, number>
    extendedPrices: Record<string, ExtendedPriceData>
}

type RatesContextType = {
    exchangeRates: ExchangeRates
    dolarRates: Record<string, DolarRate>
}

type SettingsContextType = {
    isConnected: boolean
    privacyMode: boolean
    togglePrivacyMode: () => void
}

const LivePricesContext = createContext<LivePricesContextType>({ prices: {}, extendedPrices: {} })
const RatesContext = createContext<RatesContextType>({ exchangeRates: DEFAULT_RATES, dolarRates: {} })
const SettingsContext = createContext<SettingsContextType>({
    isConnected: false,
    privacyMode: false,
    togglePrivacyMode: () => { }
})

// ─── HOOKS ────────────────────────────────────────────────────
// Granular hooks for consumers that only need specific data

/** Only subscribes to live price ticks (1s). Use for components showing asset prices. */
export function useLivePrices() {
    return useContext(LivePricesContext)
}

/** Only subscribes to exchange/dolar rates (30min). Use for conversion displays. */
export function useRates() {
    return useContext(RatesContext)
}

/** Only subscribes to settings (privacy, connection). Rarely changes. */
export function useSettings() {
    return useContext(SettingsContext)
}

/** 
 * Backwards-compatible: subscribes to ALL contexts. 
 * Use granular hooks above when possible to reduce re-renders.
 */
export function usePrices() {
    const { prices, extendedPrices } = useContext(LivePricesContext)
    const { exchangeRates, dolarRates } = useContext(RatesContext)
    const { isConnected, privacyMode, togglePrivacyMode } = useContext(SettingsContext)
    return { prices, extendedPrices, exchangeRates, dolarRates, isConnected, privacyMode, togglePrivacyMode }
}


// ─── PROVIDER ─────────────────────────────────────────────────

interface PriceProviderProps {
    children: React.ReactNode
    initialPrices: Record<string, number>
    initialRates: ExchangeRates
    symbols: string[]
    apiKey: string
    initialPrivacyMode?: boolean
}

export function PriceProvider({ children, initialPrices, initialRates, symbols, apiKey, initialPrivacyMode = false }: PriceProviderProps) {
    const [prices, setPrices] = useState<Record<string, number>>(initialPrices || {})
    const [extendedPrices, setExtendedPrices] = useState<Record<string, ExtendedPriceData>>({})
    const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(initialRates || DEFAULT_RATES)
    const [dolarRates, setDolarRates] = useState<Record<string, DolarRate>>({})
    const [isConnected, setIsConnected] = useState(false)
    const [privacyMode, setPrivacyMode] = useState(initialPrivacyMode)
    const socketRef = useRef<WebSocket | null>(null)
    const symbolsKey = useMemo(() => symbols.join(','), [symbols])

    const togglePrivacyMode = useCallback(() => {
        setPrivacyMode(prev => !prev)
    }, [])

    // Persist privacy mode changes to DB (outside of render cycle)
    const prevPrivacyMode = useRef(initialPrivacyMode)
    useEffect(() => {
        if (privacyMode !== prevPrivacyMode.current) {
            prevPrivacyMode.current = privacyMode
            persistPrivacyMode(privacyMode).catch(err => console.error('Failed to persist privacy mode', err))
        }
    }, [privacyMode])

    // Fetch exchange rates every 30 minutes
    useEffect(() => {
        const updateRates = async () => {
            const [rates, dolars] = await Promise.all([
                fetchExchangeRates(),
                fetchDolarRates()
            ])
            setExchangeRates(rates)
            setDolarRates(dolars)
        }

        updateRates()
        const interval = setInterval(updateRates, 2 * 60 * 1000) // Every 2 minutes — lightweight API
        return () => clearInterval(interval)
    }, [])

    // Fetch extended market prices
    useEffect(() => {
        if (!symbols || symbols.length === 0) return

        const fetchExtendedPrices = async () => {
            try {
                // Filter out non-stocks or cryptos that we don't fetch from Yahoo if needed, 
                // but Yahoo will just ignore or return null for invalid ones.
                const validSymbols = symbols.filter(s => !s.startsWith('BINANCE:'))
                if (validSymbols.length === 0) return

                const params = new URLSearchParams()
                params.set('symbols', validSymbols.join(','))

                const res = await fetch(`/api/market/extended?` + params.toString())
                if (res.ok) {
                    const data = await res.json()
                    setExtendedPrices(data)

                    // Sincronizar también el precio regular del mercado desde Yahoo cada 5s
                    setPrices(prev => {
                        const next = { ...prev }
                        let changed = false
                        for (const sym in data) {
                            if (data[sym]?.regularMarketPrice) {
                                next[sym] = data[sym].regularMarketPrice
                                changed = true
                            }
                        }
                        return changed ? next : prev
                    })
                }
            } catch (error) {
                console.error('Error fetching extended prices:', error)
            }
        }

        fetchExtendedPrices()
        // Poll every 5 seconds
        const interval = setInterval(fetchExtendedPrices, 5 * 1000)
        return () => clearInterval(interval)
    }, [symbolsKey])

    // Batching Ref to store high-frequency updates without re-rendering
    const pendingUpdates = useRef<Record<string, number>>({})

    // Flush updates to state every 1s
    useEffect(() => {
        const flushUpdates = () => {
            if (Object.keys(pendingUpdates.current).length > 0) {
                setPrices(prev => ({ ...prev, ...pendingUpdates.current }))
                pendingUpdates.current = {}
            }
        }

        const interval = setInterval(flushUpdates, 1000)
        return () => clearInterval(interval)
    }, [])

    // WebSocket connection
    useEffect(() => {
        if (!apiKey || symbols.length === 0) return

        const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`)
        socketRef.current = ws

        ws.onopen = () => {
            console.log('⚡ Conectado a Finnhub WebSocket (Optimized)')
            setIsConnected(true)

            symbols.forEach(symbol => {
                ws.send(JSON.stringify({ type: 'subscribe', symbol: symbol }))
            })
        }

        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data)
                if (message.type === 'trade') {
                    message.data.forEach((trade: any) => {
                        pendingUpdates.current[trade.s] = trade.p
                    })
                }
            } catch (err) {
                console.error('Error parsing WS message', err)
            }
        }

        ws.onclose = () => {
            console.log('Desconectado de Finnhub')
            setIsConnected(false)
        }

        ws.onerror = (error) => {
            console.error('WebSocket error:', error)
        }

        return () => {
            if (ws.readyState === WebSocket.OPEN) {
                symbols.forEach(symbol => {
                    ws.send(JSON.stringify({ type: 'unsubscribe', symbol: symbol }))
                })
                ws.close()
            }
        }
    }, [apiKey, symbolsKey])

    // ─── MEMOIZED VALUES (one per context) ────────────────────
    const livePricesValue = useMemo(() => ({ prices, extendedPrices }), [prices, extendedPrices])
    const ratesValue = useMemo(() => ({ exchangeRates, dolarRates }), [exchangeRates, dolarRates])
    const settingsValue = useMemo(() => ({ isConnected, privacyMode, togglePrivacyMode }), [isConnected, privacyMode, togglePrivacyMode])

    return (
        <SettingsContext.Provider value={settingsValue}>
            <RatesContext.Provider value={ratesValue}>
                <LivePricesContext.Provider value={livePricesValue}>
                    {children}
                </LivePricesContext.Provider>
            </RatesContext.Provider>
        </SettingsContext.Provider>
    )
}
