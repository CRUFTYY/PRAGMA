'use client'

import { useSidebar } from '@/context/sidebar-context'

export function DashboardShell({ children }: { children: React.ReactNode }) {
    const { collapsed } = useSidebar()

    return (
        <div
            className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid transition-[grid-template-columns] duration-300 ease-in-out"
            style={{
                gridTemplateColumns: collapsed
                    ? 'var(--sidebar-width-collapsed) minmax(0, 1fr)'
                    : 'var(--sidebar-width) minmax(0, 1fr)'
            }}
        >
            {children}
        </div>
    )
}
