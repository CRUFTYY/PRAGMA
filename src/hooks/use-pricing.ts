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

export function usePricing() {
    const [pricing, setPricing] = useState<PricingData>(DEFAULTS)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchPricing = async () => {
            try {
                const res = await fetch('/api/pricing')
                if (res.ok) {
                    const data = await res.json()
                    setPricing(data)
                }
            } catch (error) {
                console.error('Failed to fetch pricing:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchPricing()
    }, [])

    return { pricing, loading }
}
