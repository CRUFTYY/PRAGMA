'use client'

// Este componente ya no maneja el tour directamente.
// La lógica completa vive en OnboardingTour (onboarding-tour.tsx),
// que detecta hasPortfolios/hasTransactions y elige el flujo correcto.
// NewUserOnboarding solo renderiza la pantalla de estado vacío.

import { EmptyPortfolioState } from '@/components/dashboard/empty-portfolio-state'

interface NewUserOnboardingProps {
    hasPortfolios: boolean
    hasTransactions: boolean
    hasSeenOnboarding?: boolean
}

export function NewUserOnboarding({ hasPortfolios }: NewUserOnboardingProps) {
    if (!hasPortfolios) {
        return <EmptyPortfolioState />
    }

    // Has portfolio but no transactions — dashboard renders normally,
    // OnboardingTour (in layout) handles Flow B automatically.
    return null
}
