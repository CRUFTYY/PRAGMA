'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type DashboardSectionGroup = 'cartera' | 'gobernanza' | 'diagnostico'

interface SectionTab {
    href: string
    label: string
}

const SECTION_TABS: Record<DashboardSectionGroup, SectionTab[]> = {
    cartera: [
        { href: '/dashboard/positions', label: 'Posiciones' },
        { href: '/dashboard/bonds', label: 'Bonos AR' },
        { href: '/dashboard/heatmap', label: 'Mapa de calor' },
        { href: '/dashboard/exposure', label: 'Exposición' },
        { href: '/dashboard/transactions', label: 'Operaciones' },
    ],
    gobernanza: [
        { href: '/dashboard/audit', label: 'Bitácora de Tesis' },
        { href: '/dashboard/trading', label: 'Diario de Trading' },
    ],
    diagnostico: [
        { href: '/dashboard/diagnostic', label: 'Diagnóstico integral' },
        { href: '/dashboard/leak-finder', label: 'Detector de Fugas' },
        { href: '/dashboard/pro', label: 'Centro PRO' },
    ],
}

export function DashboardSectionTabs({ group }: { group: DashboardSectionGroup }) {
    const pathname = usePathname()
    const tabs = SECTION_TABS[group]

    return (
        <nav
            aria-label="Subsecciones del módulo"
            className="pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1"
        >
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#101312] p-1 border border-[var(--pv2-line)]">
                {tabs.map((tab) => {
                    const isActive = pathname === tab.href
                    return (
                        <Link
                            key={tab.href}
                            href={tab.href}
                            aria-current={isActive ? 'page' : undefined}
                            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                                isActive
                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                    : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.04]'
                            }`}
                        >
                            {tab.label}
                        </Link>
                    )
                })}
            </div>
        </nav>
    )
}
