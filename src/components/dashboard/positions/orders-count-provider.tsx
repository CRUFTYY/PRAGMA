'use client'

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { listPositionOrdersAction } from '@/app/dashboard/positions/orders-actions'

type Ctx = {
    counts: Map<string, number>
    refresh: () => Promise<void>
}

const OrdersCountCtx = createContext<Ctx>({ counts: new Map(), refresh: async () => {} })

export function OrdersCountProvider({ children }: { children: React.ReactNode }) {
    const [counts, setCounts] = useState<Map<string, number>>(new Map())

    const refresh = useCallback(async () => {
        try {
            const orders = await listPositionOrdersAction({ activeOnly: true })
            const map = new Map<string, number>()
            for (const o of orders) {
                map.set(o.asset_symbol, (map.get(o.asset_symbol) || 0) + 1)
            }
            setCounts(map)
        } catch {
            setCounts(new Map())
        }
    }, [])

    useEffect(() => {
        refresh()
        const id = setInterval(refresh, 60_000)
        return () => clearInterval(id)
    }, [refresh])

    return (
        <OrdersCountCtx.Provider value={{ counts, refresh }}>
            {children}
        </OrdersCountCtx.Provider>
    )
}

export function useOrdersCount(symbol: string): number {
    const { counts } = useContext(OrdersCountCtx)
    return counts.get(symbol) || 0
}
