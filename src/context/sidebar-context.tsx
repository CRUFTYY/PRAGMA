'use client'

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'

interface SidebarContextType {
    collapsed: boolean
    toggle: () => void
}

const SidebarContext = createContext<SidebarContextType>({ collapsed: false, toggle: () => {} })

const STORAGE_KEY = 'pragma_sidebar_collapsed'

export function SidebarProvider({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(false)

    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored === 'true') setCollapsed(true)
    }, [])

    const toggle = useCallback(() => {
        setCollapsed(prev => {
            localStorage.setItem(STORAGE_KEY, String(!prev))
            return !prev
        })
    }, [])

    return (
        <SidebarContext.Provider value={{ collapsed, toggle }}>
            {children}
        </SidebarContext.Provider>
    )
}

export const useSidebar = () => useContext(SidebarContext)
