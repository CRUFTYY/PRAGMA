'use client'

import { useMemo, useState } from 'react'
import Decimal from 'decimal.js'
import { Check, ChevronsUpDown } from 'lucide-react'
import { usePrices } from '@/context/price-context'
import { CEDEARS } from '@/lib/cedears'

const QUICK_TICKERS = ['SPY', 'AAPL', 'MELI', 'NVDA', 'KO', 'MSFT']

export function ArbitrageCalculator() {
    const { prices, dolarRates } = usePrices()
    const [selectedTicker, setSelectedTicker] = useState<string>('SPY')
    const [conversionRatio, setConversionRatio] = useState<string>('20')
    const [localPrice, setLocalPrice] = useState<string>('')
    const [usaPrice, setUsaPrice] = useState<string>('')
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [tickerFilter, setTickerFilter] = useState('')

    const refCcl = dolarRates?.contadoconliqui?.venta || dolarRates?.bolsa?.venta || 1210

    const selectTicker = (ticker: string) => {
        const entry = CEDEARS.find((c) => c.ticker === ticker)
        setSelectedTicker(ticker)
        if (entry) {
            setConversionRatio(String(entry.ratio))
        }
        const liveUsa = prices[ticker] || 0
        if (liveUsa > 0) {
            setUsaPrice(liveUsa.toFixed(2))
            const approxLocal = entry ? (liveUsa * refCcl) / entry.ratio : liveUsa * refCcl
            setLocalPrice(Math.round(approxLocal).toString())
        }
        setDropdownOpen(false)
        setTickerFilter('')
    }

    const liveSelectedUsd = prices[selectedTicker] || 0
    const effectiveUsaPrice = usaPrice || (liveSelectedUsd > 0 ? liveSelectedUsd.toFixed(2) : '')
    const effectiveLocalPrice =
        localPrice ||
        (liveSelectedUsd > 0
            ? Math.round((liveSelectedUsd * refCcl) / (Number(conversionRatio) || 1)).toString()
            : '')

    const filteredCedears = useMemo(() => {
        const q = tickerFilter.trim().toUpperCase()
        if (!q) return CEDEARS.slice(0, 40)
        return CEDEARS.filter(
            (c) => c.ticker.toUpperCase().includes(q) || c.name.toUpperCase().includes(q),
        ).slice(0, 40)
    }, [tickerFilter])

    const calc = useMemo(() => {
        try {
            const local = new Decimal(effectiveLocalPrice || 0)
            const ratio = new Decimal(conversionRatio || 0)
            const usa = new Decimal(effectiveUsaPrice || 0)
            if (local.lte(0) || ratio.lte(0) || usa.lte(0)) return null

            const impliedCcl = local.times(ratio).div(usa)
            const cclDec = new Decimal(refCcl > 0 ? refCcl : 1)
            const spreadPct = impliedCcl.minus(cclDec).div(cclDec).times(100)

            return {
                impliedCcl: impliedCcl.toDecimalPlaces(2).toNumber(),
                spreadPct: spreadPct.toDecimalPlaces(2).toNumber(),
                refCcl,
            }
        } catch {
            return null
        }
    }, [effectiveLocalPrice, conversionRatio, effectiveUsaPrice, refCcl])

    const activeEntry = CEDEARS.find((c) => c.ticker === selectedTicker)

    return (
        <div className="pv2-dash-panel p-4 sm:p-6 flex flex-col justify-between space-y-5 h-full">
            <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                    <div>
                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                            Arbitraje CEDEARs (CCL implícito)
                        </h2>
                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                            Elegí un CEDEAR y compará su cotización local frente al dólar implícito CCL.
                        </p>
                    </div>
                </div>

                {/* Chips rápidos estilo DashMock */}
                <div className="flex flex-wrap gap-1.5">
                    {QUICK_TICKERS.map((sym) => {
                        const entry = CEDEARS.find((c) => c.ticker === sym)
                        const isSel = selectedTicker === sym
                        return (
                            <button
                                key={sym}
                                type="button"
                                onClick={() => selectTicker(sym)}
                                className={`px-2.5 py-1 rounded-lg pv2-mono text-xs border transition-colors cursor-pointer ${
                                    isSel
                                        ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                        : 'bg-black/40 border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                }`}
                            >
                                {sym} {entry ? `(${entry.ratio}:1)` : ''}
                            </button>
                        )
                    })}
                </div>

                {/* Selector completo de los 250+ CEDEARs */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setDropdownOpen((v) => !v)}
                        aria-expanded={dropdownOpen}
                        className="w-full h-10 px-3.5 rounded-xl bg-black/40 border border-[var(--pv2-line)] hover:border-[var(--pv2-line-strong)] flex items-center justify-between text-xs text-[var(--pv2-ink-strong)] cursor-pointer transition-colors"
                    >
                        <span className="truncate">
                            <span className="pv2-mono font-semibold">{selectedTicker}</span>
                            {activeEntry ? ` · ${activeEntry.name} (${conversionRatio}:1)` : ''}
                        </span>
                        <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--pv2-muted)] shrink-0" aria-hidden="true" />
                    </button>

                    {dropdownOpen && (
                        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-xl bg-[#101312] border border-[var(--pv2-line-strong)] shadow-2xl p-2 space-y-2">
                            <input
                                type="text"
                                value={tickerFilter}
                                onChange={(e) => setTickerFilter(e.target.value)}
                                placeholder="Filtrar ticker o empresa…"
                                autoFocus
                                className="w-full h-9 px-3 rounded-lg bg-black/50 border border-[var(--pv2-line)] text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] outline-none focus:border-[var(--pv2-accent)]"
                            />
                            <div className="max-h-48 overflow-y-auto divide-y divide-[var(--pv2-line-soft)]">
                                {filteredCedears.map((c) => (
                                    <button
                                        key={c.ticker}
                                        type="button"
                                        onClick={() => selectTicker(c.ticker)}
                                        className="w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-white/[0.04] text-left cursor-pointer"
                                    >
                                        <span className="truncate text-[var(--pv2-ink-strong)]">
                                            <strong className="pv2-mono">{c.ticker}</strong>{' '}
                                            <span className="text-[var(--pv2-muted)]">{c.name}</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 pv2-mono text-[11px] text-[var(--pv2-faint)] shrink-0">
                                            {c.ratio}:1
                                            {selectedTicker === c.ticker && <Check className="w-3.5 h-3.5 text-[var(--pv2-accent)]" />}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Campos Subyacente NYSE, Precio Local ARS y Ratio */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-xl bg-black/35 border border-[var(--pv2-line)]">
                        <label htmlFor="arb-usa-price" className="block text-[11px] font-medium text-[var(--pv2-faint)]">
                            Subyacente NYSE (USD)
                        </label>
                        <input
                            id="arb-usa-price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={effectiveUsaPrice}
                            onChange={(e) => setUsaPrice(e.target.value)}
                            placeholder="Ej: 560.00"
                            className="w-full bg-transparent pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] focus:outline-none mt-0.5"
                        />
                    </div>
                    <div className="p-3 rounded-xl bg-black/35 border border-[var(--pv2-line)]">
                        <label htmlFor="arb-local-price" className="block text-[11px] font-medium text-[var(--pv2-faint)]">
                            Precio local BYMA (ARS)
                        </label>
                        <input
                            id="arb-local-price"
                            type="number"
                            step="10"
                            min="0"
                            value={effectiveLocalPrice}
                            onChange={(e) => setLocalPrice(e.target.value)}
                            placeholder="Ej: 33900"
                            className="w-full bg-transparent pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] focus:outline-none mt-0.5"
                        />
                    </div>
                    <div className="p-3 rounded-xl bg-black/35 border border-[var(--pv2-line)]">
                        <label htmlFor="arb-ratio" className="block text-[11px] font-medium text-[var(--pv2-faint)]">
                            Ratio conversión
                        </label>
                        <input
                            id="arb-ratio"
                            type="number"
                            step="1"
                            min="1"
                            value={conversionRatio}
                            onChange={(e) => setConversionRatio(e.target.value)}
                            className="w-full bg-transparent pv2-mono text-base font-semibold text-[var(--pv2-ink-strong)] focus:outline-none mt-0.5"
                        />
                    </div>
                </div>
            </div>

            {/* Resultado CCL Implícito */}
            <div className="p-4 rounded-xl bg-black/45 border border-[var(--pv2-line)] flex items-center justify-between gap-4">
                <div>
                    <p className="text-[11px] font-medium text-[var(--pv2-faint)]">CCL implícito del CEDEAR</p>
                    <p className="pv2-mono text-2xl font-semibold text-[var(--pv2-ink-strong)] mt-0.5">
                        {calc ? `$${calc.impliedCcl.toLocaleString('es-AR')}` : 'Completá precios'}
                    </p>
                    <p className="text-[11px] text-[var(--pv2-muted)] mt-0.5">
                        vs. CCL mercado ${Math.round(refCcl).toLocaleString('es-AR')}
                    </p>
                </div>

                {calc && (
                    <span
                        className={`pv2-mono text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${
                            calc.spreadPct <= 0
                                ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                : 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                        }`}
                    >
                        {calc.spreadPct <= 0 ? 'Descuento ' : 'Prima +'}
                        {Math.abs(calc.spreadPct).toFixed(2)}%
                    </span>
                )}
            </div>
        </div>
    )
}
