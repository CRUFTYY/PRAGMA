'use client'

import { useMemo } from 'react'
import { SerializedAssetPosition } from '@/lib/finance'
import { getAssetSector, getCurrencyExposure, Sector } from '@/lib/exposure'
import { CurrencyExposureChart } from '@/components/dashboard/exposure/currency-exposure'
import { SectorDistributionChart } from '@/components/dashboard/exposure/sector-distribution'
import { WidgetCard } from '../widgets/widget-card'

interface ExposureDashboardProps {
    positions: SerializedAssetPosition[]
    rates: Record<string, number>
}

export function ExposureDashboard({ positions, rates }: ExposureDashboardProps) {
    // 1. Calculate Currency Exposure Data
    const currencyData = useMemo(() => {
        let hardValue = 0
        let localValue = 0

        positions.forEach(pos => {
            const exposure = getCurrencyExposure(pos.symbol, pos.type, 'USD') // We assume normalized to USD in positions anyway, but getCurrencyExposure handles ARS vs non-ARS based on symbol/type logic
            
            // In serialized positions, currentValue is in USD
            const val = pos.currentValue || 0
            if (exposure === 'Hard') hardValue += val
            else localValue += val
        })

        const total = hardValue + localValue
        return [
            { name: 'Moneda Dura', value: hardValue, percentage: total > 0 ? (hardValue / total) * 100 : 0, color: '#10b981' }, // Emerald
            { name: 'Moneda Local', value: localValue, percentage: total > 0 ? (localValue / total) * 100 : 0, color: '#ef4444' } // Red
        ]
    }, [positions])

    // 2. Calculate Sector Distribution Data
    const sectorData = useMemo(() => {
        const sectors: Record<string, number> = {}
        let total = 0

        positions.forEach(pos => {
            const sector = getAssetSector(pos.symbol, pos.type)
            const val = pos.currentValue || 0
            sectors[sector] = (sectors[sector] || 0) + val
            total += val
        })

        return Object.entries(sectors)
            .map(([name, value]) => ({
                name,
                value,
                percentage: total > 0 ? (value / total) * 100 : 0
            }))
            .sort((a, b) => b.value - a.value)
    }, [positions])

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WidgetCard id="exposure-currency-chart" title="Exposición por Divisa" subtitle="Hard vs Local Currency">
                <CurrencyExposureChart data={currencyData} />
            </WidgetCard>

            <WidgetCard id="exposure-sector-chart" title="Distribución por Sector" subtitle="Industria y Categoría">
                <SectorDistributionChart data={sectorData} />
            </WidgetCard>
        </div>
    )
}
