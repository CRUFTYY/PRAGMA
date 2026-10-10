'use client'

import { useSidebar } from '@/context/sidebar-context'

// Column switch is instant: animating grid-template-columns re-lays out the
// whole dashboard on every frame, which stutters badly without a GPU.
export function DashboardShell({ children }: { children: React.ReactNode }) {
    const { collapsed } = useSidebar()

    return (
        <div
            className="min-h-screen bg-[var(--app-bg)] flex flex-col md:grid"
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
