'use client'

import React, { createContext, useContext, useEffect, useState, useRef } from 'react'

type PriceContextType = {
    prices: Record<string, number>
    isConnected: boolean
}

const PriceContext = createContext<PriceContextType>({
    prices: {},
    isConnected: false
})

export function usePrices() {
    return useContext(PriceContext)
}

interface PriceProviderProps {
    children: React.ReactNode
    initialPrices: Record<string, number>
    symbols: string[]
    apiKey: string
}

export function PriceProvider({ children, initialPrices, symbols, apiKey }: PriceProviderProps) {
    const [prices, setPrices] = useState<Record<string, number>>(initialPrices)
    const [isConnected, setIsConnected] = useState(false)
    const socketRef = useRef<WebSocket | null>(null)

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
                        // Finnhub returns 's' for symbol and 'p' for price'
                        // We map it to our internal format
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
    }, [apiKey, JSON.stringify(symbols)]) // symbols dependency needs stability

    return (
        <PriceContext.Provider value={{ prices, isConnected }}>
            {children}
        </PriceContext.Provider>
    )
}
