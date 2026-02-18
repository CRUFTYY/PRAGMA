'use client'

import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { fetchExchangeRates, fetchDolarRates, DEFAULT_RATES, type ExchangeRates, type DolarRate } from '@/lib/exchange'
import { persistPrivacyMode } from '@/app/actions'


type PriceContextType = {
    prices: Record<string, number>
    exchangeRates: ExchangeRates
    dolarRates: Record<string, DolarRate>
    isConnected: boolean
    privacyMode: boolean
    togglePrivacyMode: () => void
}

const PriceContext = createContext<PriceContextType>({
    prices: {},
    exchangeRates: DEFAULT_RATES,
    dolarRates: {},
    isConnected: false,
    privacyMode: false,
    togglePrivacyMode: () => { }
})

export function usePrices() {
    return useContext(PriceContext)
}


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
    const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(initialRates || DEFAULT_RATES)
    const [dolarRates, setDolarRates] = useState<Record<string, DolarRate>>({})
    const [isConnected, setIsConnected] = useState(false)
    const [privacyMode, setPrivacyMode] = useState(initialPrivacyMode)
    const socketRef = useRef<WebSocket | null>(null)

    const togglePrivacyMode = async () => {
        const newMode = !privacyMode
        setPrivacyMode(newMode)

        // Optimistic update, but persist to DB
        try {
            // We use fetch to call an API route or Server Action. 
            // For simplicity and to avoid exposing Supabase client here if not present, we can use a server action or API.
            // But wait, this is a client component. We can import a server action if we create one.
            // Or just use fetch to an API route. 
            // Let's assume we have a server action or just fire and forget for now?
            // Better: Create a server action in `app/actions.ts` or similar.
            await persistPrivacyMode(newMode)
        } catch (err) {
            console.error('Failed to persist privacy mode', err)
        }
    }

    // ... rest of effect ...
    useEffect(() => {
        const updateRates = async () => {
            const [rates, dolars] = await Promise.all([
                fetchExchangeRates(),
                fetchDolarRates()
            ])
            setExchangeRates(rates)
            setDolarRates(dolars)
        }

        // Initial fetch
        updateRates()

        // Update every 30 minutes
        const interval = setInterval(updateRates, 30 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    // Batching Ref to store high-frequency updates without re-rendering
    const pendingUpdates = useRef<Record<string, number>>({})
    const lastUpdateId = useRef<NodeJS.Timeout | null>(null)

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

    useEffect(() => {
        if (!apiKey || symbols.length === 0) return

        const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`)
        socketRef.current = ws

        ws.onopen = () => {
            console.log('⚡ Conectado a Finnhub WebSocket (Optimized)')
            setIsConnected(true)

            // Subscribe to all symbols
            symbols.forEach(symbol => {
                ws.send(JSON.stringify({ type: 'subscribe', symbol: symbol }))
            })
        }

        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data)
                if (message.type === 'trade') {
                    // STORE in ref, DO NOT trigger state update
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
    }, [apiKey, JSON.stringify(symbols)])

    return (
        <PriceContext.Provider value={{ prices, exchangeRates, dolarRates, isConnected, privacyMode, togglePrivacyMode }}>
            {children}
        </PriceContext.Provider>
    )
}
