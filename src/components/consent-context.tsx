'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

export type ConsentType = 'technical' | 'analytics' | 'marketing'

interface ConsentState {
    technical: boolean
    analytics: boolean
    marketing: boolean
}

interface ConsentContextType {
    consent: ConsentState
    isLoaded: boolean
    updateConsent: (newConsent: Partial<ConsentState>) => void
    acceptAll: () => void
    declineAll: () => void
}

const STORAGE_KEY = 'pragma_privacy_consent_v1'

const defaultState: ConsentState = {
    technical: true, // Essential for session/auth
    analytics: false,
    marketing: false,
}

const ConsentContext = createContext<ConsentContextType | undefined>(undefined)

export function ConsentProvider({ children }: { children: React.ReactNode }) {
    const [consent, setConsent] = useState<ConsentState>(defaultState)
    const [isLoaded, setIsLoaded] = useState(false)

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
            try {
                const parsed = JSON.parse(stored)
                setConsent({ ...defaultState, ...parsed, technical: true })
            } catch (e) {
                console.error("Error parsing consent storage", e)
            }
        }
        setIsLoaded(true)
    }, [])

    const updateConsent = (newConsent: Partial<ConsentState>) => {
        const updated = { ...consent, ...newConsent, technical: true }
        setConsent(updated)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
        
        // Dispatch custom event for vanilla JS or manual script loads
        window.dispatchEvent(new CustomEvent('pragma_consent_updated', { detail: updated }))
    }

    const acceptAll = () => {
        updateConsent({ technical: true, analytics: true, marketing: true })
    }

    const declineAll = () => {
        updateConsent({ technical: true, analytics: false, marketing: false })
    }

    return (
        <ConsentContext.Provider value={{ consent, isLoaded, updateConsent, acceptAll, declineAll }}>
            {children}
        </ConsentContext.Provider>
    )
}

export function useConsent() {
    const context = useContext(ConsentContext)
    if (context === undefined) {
        throw new Error('useConsent must be used within a ConsentProvider')
    }
    return context
}
