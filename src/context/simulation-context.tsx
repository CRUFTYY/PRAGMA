'use client'

import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react'

export type SimulationAdjustments = {
    [key: string]: number // percentage change (e.g., 20 for +20%, -10 for -10%)
}

interface SimulationContextType {
    active: boolean
    toggleSimulation: () => void
    adjustments: SimulationAdjustments
    setAdjustment: (key: string, value: number) => void
    resetSimulation: () => void
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined)

export function SimulationProvider({ children }: { children: ReactNode }) {
    const [active, setActive] = useState(false)
    const [adjustments, setAdjustments] = useState<SimulationAdjustments>({
        'USD_RATE': 0,
        'INFLATION': 0
    })

    const toggleSimulation = useCallback(() => setActive(prev => !prev), [])

    const setAdjustment = useCallback((key: string, value: number) => {
        setAdjustments(prev => ({
            ...prev,
            [key]: value
        }))
    }, [])

    const resetSimulation = useCallback(() => {
        setAdjustments({
            'USD_RATE': 0,
            'INFLATION': 0
        })
        setActive(false)
    }, [])

    const value = useMemo(() => ({
        active, toggleSimulation, adjustments, setAdjustment, resetSimulation
    }), [active, toggleSimulation, adjustments, setAdjustment, resetSimulation])

    return (
        <SimulationContext.Provider value={value}>
            {children}
        </SimulationContext.Provider>
    )
}

export function useSimulation() {
    const context = useContext(SimulationContext)
    if (context === undefined) {
        throw new Error('useSimulation must be used within a SimulationProvider')
    }
    return context
}
