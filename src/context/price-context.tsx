'use client'

import React, { createContext, useContext, useEffect, useState, useRef, useMemo, useCallback } from 'react'
import { DEFAULT_RATES, type ExchangeRates, type DolarRate } from '@/lib/exchange'
import { persistPrivacyMode, persistPreferredFx } from '@/app/actions'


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
    displayCurrency: 'USD' | 'ARS'
    setDisplayCurrency: (currency: 'USD' | 'ARS') => void
    refreshInterval: number
    setRefreshInterval: (interval: number) => void
    preferredFx: string
    setPreferredFx: (fx: string) => void
}

const LivePricesContext = createContext<LivePricesContextType>({ prices: {}, extendedPrices: {} })
const RatesContext = createContext<RatesContextType>({ exchangeRates: DEFAULT_RATES, dolarRates: {} })
const SettingsContext = createContext<SettingsContextType>({
    isConnected: false,
    privacyMode: false,
    togglePrivacyMode: () => { },
    displayCurrency: 'USD',
    setDisplayCurrency: () => { },
    refreshInterval: 15,
    setRefreshInterval: () => { },
    preferredFx: 'mep',
    setPreferredFx: () => { }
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
    initialPrivacyMode?: boolean
    initialPreferredFx?: string
}

export function PriceProvider({ children, initialPrices, initialRates, symbols, initialPrivacyMode = false, initialPreferredFx = 'mep' }: PriceProviderProps) {
    const [prices, setPrices] = useState<Record<string, number>>(initialPrices || {})
    const [extendedPrices, setExtendedPrices] = useState<Record<string, ExtendedPriceData>>({})
    const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(initialRates || DEFAULT_RATES)
    const [dolarRates, setDolarRates] = useState<Record<string, DolarRate>>({})
    const [isConnected, setIsConnected] = useState(false)
    const [privacyMode, setPrivacyMode] = useState(initialPrivacyMode)
    const [displayCurrency, setDisplayCurrencyState] = useState<'USD' | 'ARS'>('USD')
    const [refreshInterval, setRefreshInterval] = useState(15) // Default 15s for free users
    const [preferredFx, setPreferredFxState] = useState(initialPreferredFx)
    const socketRef = useRef<WebSocket | null>(null)
    const symbolsKey = useMemo(() => symbols.join(','), [symbols])

    // Load initial interval and display currency from localStorage
    useEffect(() => {
        const savedInterval = localStorage.getItem('pragma_refresh_interval')
        if (savedInterval) setRefreshInterval(Number(savedInterval))
        const savedCurrency = localStorage.getItem('pragma_currency')
        if (savedCurrency === 'ARS' || savedCurrency === 'USD') {
            setDisplayCurrencyState(savedCurrency)
        }
        // Migrate legacy localStorage preferred_fx to DB value (one-time cleanup)
        localStorage.removeItem('pragma_preferred_fx')
    }, [])

    const setDisplayCurrency = useCallback((val: 'USD' | 'ARS') => {
        setDisplayCurrencyState(val)
        try {
            localStorage.setItem('pragma_currency', val)
        } catch {
            // noop
        }
    }, [])

    const handleSetRefreshInterval = useCallback((val: number) => {
        setRefreshInterval(val)
        localStorage.setItem('pragma_refresh_interval', val.toString())
    }, [])

    const handleSetPreferredFx = useCallback((val: string) => {
        setPreferredFxState(val)
        persistPreferredFx(val).catch(err => console.error('Failed to persist preferred_fx', err))
    }, [])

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

    // Global keyboard shortcut for Ghost Mode (Alt + P)
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if user is typing in an input
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
            
            if (e.altKey && e.key.toLowerCase() === 'p') {
                e.preventDefault()
                togglePrivacyMode()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [togglePrivacyMode])

    // Fetch exchange rates on mount, then every 30 minutes (rates change slowly).
    // Delay inicial de 2s para que la página se hidrate y sea interactiva antes de
    // disparar llamadas de red al servidor de precios.
    useEffect(() => {
        const updateRates = async () => {
            try {
                const res = await fetch('/api/market/rates')
                if (res.ok) {
                    const data = await res.json()
                    setExchangeRates(data.rates || DEFAULT_RATES)
                    setDolarRates(data.dolars || {})
                }
            } catch (error) {
                console.error('Failed to fetch rates via proxy:', error)
            }
        }

        const initialTimer = setTimeout(updateRates, 2000)
        const interval = setInterval(updateRates, 30 * 60 * 1000) // 30 minutos
        return () => {
            clearTimeout(initialTimer)
            clearInterval(interval)
        }
    }, []) // No dependency on refreshInterval — rates are not live price data

    // Fetch extended market prices
    useEffect(() => {
        if (!symbols || symbols.length === 0) {
            setIsConnected(true) // No symbols ≠ disconnected; still connected, just no assets
            return
        }

        const fetchLivePrices = async () => {
            try {
                const params = new URLSearchParams()
                params.set('symbols', symbols.join(','))

                const res = await fetch(`/api/market/extended?` + params.toString())
                if (res.ok) {
                    const data = await res.json()
                    setExtendedPrices(data)
                    setIsConnected(true) // Actively receiving data

                    // Sincronizar también el precio más relevante según el estado del mercado
                    setPrices(prev => {
                        const next = { ...prev }
                        let changed = false
                        for (const sym in data) {
                            const quote = data[sym]
                            if (!quote) continue

                            let activePrice = quote.regularMarketPrice

                            // Ajustamos basado en el estado del mercado si hay precios de horas extendidas disponibles
                            if (quote.marketState === 'PRE' || quote.marketState === 'PREPRE') {
                                activePrice = quote.preMarketPrice || activePrice
                            } else if (quote.marketState === 'POST' || quote.marketState === 'POSTPOST' || quote.marketState === 'CLOSED') {
                                activePrice = quote.postMarketPrice || activePrice
                            }

                            // Asegurar que sea numérico y no falsy
                            if (activePrice && activePrice > 0 && next[sym] !== activePrice) {
                                next[sym] = activePrice
                                changed = true
                            }
                        }
                        return changed ? next : prev
                    })
                } else {
                    setIsConnected(false)
                }
            } catch (error) {
                console.error('Error fetching live prices:', error)
                setIsConnected(false)
            }
        }

        // Delay inicial de 3s antes del primer fetch de precios — deja que la UI se estabilice.
        const initialTimer = setTimeout(fetchLivePrices, 3000)
        const interval = setInterval(fetchLivePrices, refreshInterval * 1000)
        return () => {
            clearTimeout(initialTimer)
            clearInterval(interval)
        }
    }, [symbolsKey, refreshInterval])


    // ─── MEMOIZED VALUES (one per context) ────────────────────
    const livePricesValue = useMemo(() => ({ prices, extendedPrices }), [prices, extendedPrices])
    const ratesValue = useMemo(() => ({ exchangeRates, dolarRates }), [exchangeRates, dolarRates])
    const settingsValue = useMemo(() => ({ isConnected, privacyMode, togglePrivacyMode, displayCurrency, setDisplayCurrency, refreshInterval, setRefreshInterval: handleSetRefreshInterval, preferredFx, setPreferredFx: handleSetPreferredFx }), [isConnected, privacyMode, togglePrivacyMode, displayCurrency, setDisplayCurrency, refreshInterval, handleSetRefreshInterval, preferredFx, handleSetPreferredFx])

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
