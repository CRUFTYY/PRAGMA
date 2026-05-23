'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import type { Transition } from 'framer-motion'
import { Sparkles, Target, Calculator, Bell } from 'lucide-react'
import { GoalTrackingCard, type Goal } from './goal-tracking-card'
import { WhatIfCalculator } from './what-if-calculator'
import { usePrices } from '@/context/price-context'
import { processPortfolio, serializePositions } from '@/lib/finance'

interface ProDashboardClientProps {
    goals: Goal[]
    userId: string
}

const BASE_TRANSITION: Transition = { duration: 0.4, ease: 'easeOut' }

const fadeIn = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } }

/**
 * ProDashboardClient
 *
 * Client-side shell for the /dashboard/pro page. Fetches live positions
 * from the shared price context and renders PRO-exclusive widgets.
 * Goals CRUD is handled via /api/goals route.
 */
export function ProDashboardClient({ goals: initialGoals, userId }: ProDashboardClientProps) {
    const [isMounted, setIsMounted] = useState(false)
    const [goals, setGoals] = useState<Goal[]>(initialGoals)
    const { prices, exchangeRates, dolarRates } = usePrices()

    // Hydration mismatch prevention (uses dynamic dates inside components)
    useEffect(() => {
        setIsMounted(true)
    }, [])

    // Get live portfolio positions for What-If calculator
    // Note: transactions are not available in this route, so we use an empty array.
    // The What-If calculator will show 0 positions until the user navigates back.
    // A future improvement could share transaction state via context/Server Action.
    const emptyPositions = serializePositions(processPortfolio([], exchangeRates))

    // Approximate current net worth from dolar rates (simplified for PRO hub)
    const mepRate = dolarRates?.bolsa?.venta || 1250
    const currentNetWorth = 0 // Will be populated once transactions are loaded

    const handleGoalCreate = useCallback(async (data: { name: string; target_amount: number; target_date: string }) => {
        const res = await fetch('/api/goals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
        if (!res.ok) {
            const body = await res.json().catch(() => ({}))
            throw new Error(body.error || 'Error al crear objetivo')
        }
        const newGoal: Goal = await res.json()
        setGoals(prev => [newGoal, ...prev])
    }, [])

    const handleGoalDelete = useCallback(async (id: string) => {
        const res = await fetch(`/api/goals?id=${id}`, { method: 'DELETE' })
        if (!res.ok) throw new Error('Error al eliminar objetivo')
        setGoals(prev => prev.filter(g => g.id !== id))
    }, [])

    if (!isMounted) return <div className="min-h-screen" />

    return (
        <div className="space-y-8 pb-16">
            {/* Header */}
            <motion.div {...fadeIn} transition={{ ...BASE_TRANSITION }} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)]">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-black text-white tracking-tight">PRO Hub</h1>
                    <p className="text-sm text-zinc-400">Tus herramientas exclusivas de análisis patrimonial</p>
                </div>
            </motion.div>

            {/* Feature badges */}
            <motion.div
                {...fadeIn}
                transition={{ ...BASE_TRANSITION, delay: 0.05 }}
                className="flex flex-wrap gap-2"
            >
                {[
                    { icon: Target, label: 'Objetivos Patrimoniales', color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
                    { icon: Calculator, label: 'What-If Scenarios', color: 'text-violet-400 bg-violet-500/10 border-violet-500/20' },
                    { icon: Bell, label: 'Alertas Avanzadas', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                ].map(({ icon: Icon, label, color }) => (
                    <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${color}`}>
                        <Icon className="w-3 h-3" />
                        {label}
                    </span>
                ))}
            </motion.div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <motion.div {...fadeIn} transition={{ ...BASE_TRANSITION, delay: 0.1 }}>
                    <GoalTrackingCard
                        goals={goals}
                        currentValueUSD={currentNetWorth}
                        onGoalCreate={handleGoalCreate}
                        onGoalDelete={handleGoalDelete}
                    />
                </motion.div>

                <motion.div {...fadeIn} transition={{ ...BASE_TRANSITION, delay: 0.15 }}>
                    <WhatIfCalculator
                        positions={emptyPositions}
                        currentNetWorth={currentNetWorth}
                    />
                </motion.div>
            </div>

            {/* Coming soon */}
            <motion.div
                {...fadeIn}
                transition={{ ...BASE_TRANSITION, delay: 0.2 }}
                className="p-5 rounded-2xl border border-dashed border-zinc-800 text-center"
            >
                <Bell className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
                <p className="text-sm font-bold text-zinc-500">Alertas Avanzadas de Portfolio</p>
                <p className="text-xs text-zinc-600 mt-1">
                    Configura alertas por valor total, concentración y drawdown — próximamente disponible en esta sección.
                </p>
            </motion.div>
        </div>
    )
}
