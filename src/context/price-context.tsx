'use client'

import React, { createContext, useContext, useEffect, useState, useRef } from 'react'
import { fetchExchangeRates, DEFAULT_RATES, type ExchangeRates } from '@/lib/exchange'

type PriceContextType = {
    prices: Record<string, number>
    exchangeRates: ExchangeRates
    isConnected: boolean
}

const PriceContext = createContext<PriceContextType>({
    prices: {},
    exchangeRates: DEFAULT_RATES,
    isConnected: false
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
}

export function PriceProvider({ children, initialPrices, initialRates, symbols, apiKey }: PriceProviderProps) {
    const [prices, setPrices] = useState<Record<string, number>>(initialPrices)
    const [exchangeRates, setExchangeRates] = useState<ExchangeRates>(initialRates)
    const [isConnected, setIsConnected] = useState(false)
    const socketRef = useRef<WebSocket | null>(null)

    // Fetch exchange rates periodically
    useEffect(() => {
        const updateRates = async () => {
            const rates = await fetchExchangeRates()
            setExchangeRates(rates)
        }

        // Update every 30 minutes
        const interval = setInterval(updateRates, 30 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (!apiKey || symbols.length === 0) return

        const ws = new WebSocket(`wss://ws.finnhub.io?token=${apiKey}`)
        socketRef.current = ws

        ws.onopen = () => {
            console.log('⚡ Conectado a Finnhub WebSocket')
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
                    const updates: Record<string, number> = {}
                    message.data.forEach((trade: any) => {
                        updates[trade.s] = trade.p
                    })

                    setPrices(prev => ({ ...prev, ...updates }))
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
        <PriceContext.Provider value={{ prices, exchangeRates, isConnected }}>
            {children}
        </PriceContext.Provider>
    )
}
