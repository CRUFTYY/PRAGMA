'use client'

import { useEffect, useState } from 'react'

export interface PricingData {
    priceMonthlyUsd: number
    priceQuarterlyUsd: number
    quarterlyDiscountPct: number
}

const DEFAULTS: PricingData = {
    priceMonthlyUsd: 12,
    priceQuarterlyUsd: 28.80,
    quarterlyDiscountPct: 20,
}

// Un solo pedido por carga de página, compartido entre todos los componentes que usan el hook
let pricingPromise: Promise<PricingData | null> | null = null

function loadPricing(): Promise<PricingData | null> {
    if (!pricingPromise) {
        pricingPromise = fetch('/api/pricing')
            .then(res => (res.ok ? res.json() : null))
            .catch(error => {
                console.error('Failed to fetch pricing:', error)
                pricingPromise = null // permitir reintento en el próximo montaje
                return null
            })
    }
    return pricingPromise
}

export function usePricing() {
    const [pricing, setPricing] = useState<PricingData>(DEFAULTS)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false
        loadPricing().then(data => {
            if (cancelled) return
            if (data) setPricing(data)
            setLoading(false)
        })
        return () => { cancelled = true }
    }, [])

    return { pricing, loading }
}
