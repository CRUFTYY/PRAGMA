'use client'

import { createContext, useContext } from 'react'

export type PreviewTheme = 'dark'

interface PreviewThemeContextValue {
    theme: PreviewTheme
}

const PreviewThemeContext = createContext<PreviewThemeContextValue>({
    theme: 'dark',
})

/**
 * Proveedor de apariencia oscura editorial fija para el catálogo /preview-v2
 * (evita un selector independiente desconectado de la preferencia del sistema).
 */
export function PreviewThemeProvider({
    children,
    className,
}: {
    children: React.ReactNode
    className: string
}) {
    return (
        <PreviewThemeContext.Provider value={{ theme: 'dark' }}>
            <div data-pv2-theme="dark" className={className}>
                {children}
            </div>
        </PreviewThemeContext.Provider>
    )
}

export function usePreviewTheme() {
    return useContext(PreviewThemeContext)
}
