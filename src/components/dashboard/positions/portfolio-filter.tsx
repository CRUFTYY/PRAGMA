'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Check, Wallet } from 'lucide-react'

export function PortfolioFilter({
    allPortfolios,
    validPortfolioId,
}: {
    allPortfolios: { id: string; name: string }[] | null
    validPortfolioId: string | undefined
}) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const selectedName = validPortfolioId
        ? allPortfolios?.find((p) => p.id === validPortfolioId)?.name ?? 'Todas las cuentas'
        : 'Todas las cuentas'

    return (
        <div className="relative w-fit" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                className={`inline-flex items-center justify-between gap-4 min-h-[40px] min-w-[240px] px-3.5 py-2 rounded-xl bg-[#101312] border transition-colors cursor-pointer ${
                    isOpen ? 'border-white/25' : 'border-[var(--pv2-line-strong)] hover:border-white/20'
                }`}
            >
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[var(--pv2-ink-strong)] truncate">
                    <Wallet className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" aria-hidden="true" />
                    <span className="truncate">{selectedName}</span>
                </span>
                <ChevronDown
                    className={`w-3.5 h-3.5 text-[var(--pv2-muted)] transition-transform duration-150 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                />
            </button>

            {isOpen && (
                <div
                    role="listbox"
                    className="absolute z-40 top-[calc(100%+6px)] left-0 w-full min-w-[240px] bg-[#101312] border border-[var(--pv2-line-strong)] shadow-[0_20px_60px_rgba(0,0,0,0.75)] rounded-xl p-1.5 space-y-0.5"
                >
                    <button
                        type="button"
                        role="option"
                        aria-selected={!validPortfolioId}
                        onClick={() => {
                            document.cookie = 'pragma_portfolio_id=; path=/; max-age=0;'
                            window.location.reload()
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex justify-between items-center cursor-pointer ${
                            !validPortfolioId
                                ? 'bg-white/[0.08] text-[var(--pv2-ink-strong)] font-semibold'
                                : 'text-[var(--pv2-muted)] hover:text-white hover:bg-white/[0.04]'
                        }`}
                    >
                        <span>Todas las cuentas</span>
                        {!validPortfolioId && <Check className="w-3.5 h-3.5 text-[var(--pv2-accent)]" />}
                    </button>

                    {allPortfolios?.map((p) => {
                        const active = validPortfolioId === p.id
                        return (
                            <button
                                key={p.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    document.cookie = `pragma_portfolio_id=${p.id}; path=/; max-age=31536000;`
                                    window.location.reload()
                                }}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex justify-between items-center cursor-pointer ${
                                    active
                                        ? 'bg-white/[0.08] text-[var(--pv2-ink-strong)] font-semibold'
                                        : 'text-[var(--pv2-muted)] hover:text-white hover:bg-white/[0.04]'
                                }`}
                            >
                                <span className="truncate">{p.name}</span>
                                {active && <Check className="w-3.5 h-3.5 text-[var(--pv2-accent)] shrink-0" />}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
