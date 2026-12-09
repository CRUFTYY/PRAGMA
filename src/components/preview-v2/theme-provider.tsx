'use client'

import { createContext, useCallback, useContext, useSyncExternalStore } from 'react'

export type PreviewTheme = 'light' | 'dark'

interface PreviewThemeContextValue {
    theme: PreviewTheme
    toggleTheme: () => void
}

const PreviewThemeContext = createContext<PreviewThemeContextValue>({
    theme: 'dark',
    toggleTheme: () => {},
})

const STORAGE_KEY = 'pragma-pv2-theme'
const THEME_EVENT = 'pragma-pv2-theme-change'

function subscribeTheme(callback: () => void) {
    if (typeof window === 'undefined') return () => {}
    window.addEventListener('storage', callback)
    window.addEventListener(THEME_EVENT, callback)
    return () => {
        window.removeEventListener('storage', callback)
        window.removeEventListener(THEME_EVENT, callback)
    }
}

function getThemeSnapshot(): PreviewTheme {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        return saved === 'light' ? 'light' : 'dark'
    } catch {
        return 'dark'
    }
}

function getServerThemeSnapshot(): PreviewTheme {
    return 'dark'
}

export function PreviewThemeProvider({
    children,
    className,
}: {
    children: React.ReactNode
    className: string
}) {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot)

    const toggleTheme = useCallback(() => {
        const next: PreviewTheme = getThemeSnapshot() === 'light' ? 'dark' : 'light'
        try {
            window.localStorage.setItem(STORAGE_KEY, next)
            window.dispatchEvent(new Event(THEME_EVENT))
        } catch {
            // Ignore storage errors in restricted environments
        }
    }, [])

    return (
        <PreviewThemeContext.Provider value={{ theme, toggleTheme }}>
            <div data-pv2-theme={theme} className={className}>
                {children}
            </div>
        </PreviewThemeContext.Provider>
    )
}

export function usePreviewTheme() {
    return useContext(PreviewThemeContext)
}
