'use client'

import React, { memo, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { AssetLogo } from '@/components/ui/asset-logo'
import { PrivacyMask } from '@/components/ui/privacy-mask'
import { formatCurrency, formatPrice } from '@/lib/finance'
import { cleanSymbol as cleanDisplaySymbol } from '@/lib/utils'
import { ChevronUp, ChevronDown, Filter, Eye, EyeOff, Pencil, Check, X, Loader2 } from 'lucide-react'
import { adjustLiquidityAction } from '@/app/dashboard/positions/actions'
import { toast } from 'sonner'
import Decimal from 'decimal.js'

interface AssetsWidgetProps {
    positions: any[]
    currency: 'USD' | 'ARS'
    getRate: (type: string) => number
    extendedPrices?: Record<string, any>
    /** Portafolio activo; necesario para editar la liquidez (undefined en vista Global) */
    portfolioId?: string
}

type SortKey = 'symbol' | 'value' | 'pnl'
type SortDir = 'asc' | 'desc'
type TypeFilter = 'ALL' | 'CRYPTO' | 'STOCK' | 'FIAT' | 'BOND'

export const AssetsWidget = memo(function AssetsWidget({ positions, currency, getRate, extendedPrices = {}, portfolioId }: AssetsWidgetProps) {
    const router = useRouter()
    const [sortKey, setSortKey] = useState<SortKey>('value')
    const [sortDir, setSortDir] = useState<SortDir>('desc')
    const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL')
    const [expandedLiquidity, setExpandedLiquidity] = useState(false)
    const [hidePrecioProm, setHidePrecioProm] = useState(false)

    // Edición directa de liquidez por moneda
    const [liquidityEditMode, setLiquidityEditMode] = useState(false)
    const [editingSymbol, setEditingSymbol] = useState<string | null>(null)
    const [editValue, setEditValue] = useState('')
    const [savingSymbol, setSavingSymbol] = useState<string | null>(null)

    const toggleLiquidityEditMode = (e: React.MouseEvent) => {
        e.stopPropagation()
        setLiquidityEditMode(prev => {
            const next = !prev
            if (next) setExpandedLiquidity(true)  // al editar, aseguramos ver el desglose
            else cancelEditingLiquidity()          // al salir, cerramos cualquier edición en curso
            return next
        })
    }

    const startEditingLiquidity = (e: React.MouseEvent, symbol: string, currentQty: number) => {
        e.stopPropagation()
        setEditingSymbol(symbol)
        setEditValue(String(Number(currentQty.toFixed(2))))
    }

    const cancelEditingLiquidity = (e?: React.MouseEvent) => {
        e?.stopPropagation()
        setEditingSymbol(null)
        setEditValue('')
    }

    const saveLiquidity = async (e: React.MouseEvent | React.FormEvent, symbol: string, currentQty: number) => {
        e.preventDefault()
        if ('stopPropagation' in e) e.stopPropagation()

        const target = parseFloat(editValue)
        if (isNaN(target)) {
            toast.error('Ingresá un monto válido')
            return
        }

        // Delta en unidades nativas de la moneda (precisión decimal segura)
        const delta = new Decimal(target).minus(new Decimal(currentQty)).toDecimalPlaces(2).toNumber()
        if (delta === 0) {
            cancelEditingLiquidity()
            return
        }

        setSavingSymbol(symbol)
        try {
            await adjustLiquidityAction({
                portfolioId,
                currency: symbol,
                delta,
                targetQuantity: target,
            })
            toast.success(`Liquidez en ${symbol} actualizada`)
            setEditingSymbol(null)
            setEditValue('')
            router.refresh()
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'No se pudo actualizar la liquidez')
        } finally {
            setSavingSymbol(null)
        }
    }

    const formatMoney = (amount: number) => {
        return formatCurrency(Number(amount), currency)
    }

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc')
        } else {
            setSortKey(key)
            setSortDir('desc')
        }
    }

    const filteredAndSorted = useMemo(() => {
        let items = [...positions]

        // Filter
        if (typeFilter !== 'ALL') {
            items = items.filter(p => {
                if (typeFilter === 'FIAT') return p.symbol === 'Liquidez'
                return p.type === typeFilter
            })
        }

        // Sort
        items.sort((a, b) => {
            let aVal: number, bVal: number
            if (sortKey === 'symbol') {
                return sortDir === 'asc'
                    ? a.symbol.localeCompare(b.symbol)
                    : b.symbol.localeCompare(a.symbol)
            }
            if (sortKey === 'value') {
                aVal = currency === 'USD' ? a.currentValue : (a.currentValueARS || 0)
                bVal = currency === 'USD' ? b.currentValue : (b.currentValueARS || 0)
            } else {
                aVal = a.unrealizedPLPercent || 0
                bVal = b.unrealizedPLPercent || 0
            }
            return sortDir === 'asc' ? aVal - bVal : bVal - aVal
        })

        return items
    }, [positions, sortKey, sortDir, typeFilter, currency])

    const SortIcon = ({ column }: { column: SortKey }) => {
        if (sortKey !== column) return null
        return sortDir === 'asc'
            ? <ChevronUp className="w-3 h-3 inline ml-1" />
            : <ChevronDown className="w-3 h-3 inline ml-1" />
    }

    const filters: { key: TypeFilter, label: string }[] = [
        { key: 'ALL', label: 'Todo' },
        { key: 'CRYPTO', label: 'Cripto' },
        { key: 'STOCK', label: 'Acciones' },
        { key: 'BOND', label: 'Bonos' },
        { key: 'FIAT', label: 'Cash' },
    ]

    return (
        <div className="w-full">
            {/* Filter bar */}
            <div className="flex items-center gap-0.5 md:gap-1 px-3 md:px-4 py-2 border-b border-white/5">
                <Filter className="w-3 h-3 text-zinc-500 mr-0.5 md:mr-1 shrink-0" />
                {filters.map(f => (
                    <button
                        key={f.key}
                        onClick={() => setTypeFilter(f.key)}
                        className={`px-2 md:px-2.5 py-1 text-micro md:text-micro font-bold uppercase tracking-wider rounded-md transition duration-[var(--transition-base)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${typeFilter === f.key
                            ? 'bg-[var(--tab-bg-active)] text-[var(--tab-text-active)] shadow-[var(--tab-shadow-active)]'
                            : 'text-[var(--tab-text-default)] hover:text-[var(--tab-text-hover)] hover:bg-[var(--tab-bg-hover)]'
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            <div className="scroll-fade-x">
                <table className="w-full text-left text-micro md:text-sm">
                    <thead className="bg-[var(--widget-header-bg)] text-[var(--text-tertiary)] uppercase tracking-widest text-micro font-bold">
                        <tr>
                            <th
                                className="px-2 py-3 md:p-4 font-bold text-white cursor-pointer hover:text-zinc-300 transition-colors select-none"
                                onClick={() => handleSort('symbol')}
                            >
                                Activo <SortIcon column="symbol" />
                            </th>
                            <th className="px-2 py-3 md:p-4 text-right">Cantidad</th>
                            <th className="px-2 py-3 md:p-4 text-right">
                                <span className="inline-flex items-center gap-1.5">
                                    Precio Prom.
                                    <button
                                        onClick={() => setHidePrecioProm(v => !v)}
                                        className="text-zinc-500 hover:text-zinc-300 transition-colors"
                                        title={hidePrecioProm ? 'Mostrar precio promedio' : 'Ocultar precio promedio'}
                                    >
                                        {hidePrecioProm ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                    </button>
                                </span>
                            </th>
                            <th className="px-2 py-3 md:p-4 text-right font-mono">Mercado</th>
                            <th
                                className="px-2 py-3 md:p-4 text-right cursor-pointer hover:text-zinc-300 transition-colors select-none"
                                onClick={() => handleSort('value')}
                            >
                                Valor ({currency}) <SortIcon column="value" />
                            </th>
                            <th
                                className="px-2 py-3 md:p-4 text-right cursor-pointer hover:text-zinc-300 transition-colors select-none"
                                onClick={() => handleSort('pnl')}
                            >
                                PNL % <SortIcon column="pnl" />
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--widget-border)]">
                        {filteredAndSorted.map((pos) => {
                            const isCash = pos.symbol === 'Liquidez'
                            const isShortPos = !isCash && !!(pos as any).isShort
                            const posLeverage = (pos as any).leverage as number | undefined
                            const posLiqPrice = (pos as any).liquidationPrice as number | undefined

                            // currentValue ya es margen (ajustado por leverage en el hook) — siempre positivo para shorts
                            const rawValue = currency === 'USD' ? pos.currentValue : (pos as any).currentValueARS
                            const displayValue = Math.abs(rawValue)
                            const displayCost = currency === 'USD' ? Math.abs(pos.averageCost) : Math.abs(pos.averageCost) * getRate(pos.type)

                            // Liq price warning: within 10% of current price
                            const currentPriceForLiq = pos.currentPrice || 0
                            const liqWarning = posLiqPrice && currentPriceForLiq > 0
                                ? (isShortPos
                                    ? (currentPriceForLiq / posLiqPrice) >= 0.9  // short: liq above current
                                    : (currentPriceForLiq / posLiqPrice) <= 1.1) // long: liq below current
                                : false

                            const posExtended = extendedPrices[pos.symbol]
                            const isPreMarket = posExtended?.marketState === 'PRE' || posExtended?.marketState === 'PREPRE'
                            const isPostMarket = posExtended?.marketState === 'POST' || posExtended?.marketState === 'POSTPOST' || posExtended?.marketState === 'CLOSED'
                            const isRegularMarket = !isPreMarket && !isPostMarket
                            const marketStateBadge = isPreMarket ? 'PRE' : isPostMarket ? 'POST' : null

                            // Columna "Mercado": siempre muestra el cierre regular de la última sesión.
                            // pos.currentPrice contiene el precio activo (pre/post durante horas extendidas).
                            // Para la columna de precio mostramos el cierre regular; el badge muestra el extendido.
                            const regularPriceRaw = posExtended?.regularMarketPrice
                            const mainPriceRaw = (!isRegularMarket && regularPriceRaw) ? regularPriceRaw : pos.currentPrice
                            const displayPriceFromMarket = currency === 'USD' ? (mainPriceRaw || 0) : (mainPriceRaw || 0) * getRate(pos.type)

                            // Precio extendido actual (pre o post) para mostrar en el badge
                            const extendedPriceRaw = isPreMarket ? posExtended?.preMarketPrice : isPostMarket ? posExtended?.postMarketPrice : undefined
                            const extendedChange = isPreMarket ? posExtended?.preMarketChangePercent : isPostMarket ? posExtended?.postMarketChangePercent : undefined
                            const refPriceRaw = !isRegularMarket && extendedPriceRaw ? extendedPriceRaw : undefined
                            const refPrice = refPriceRaw && (currency === 'USD' ? refPriceRaw : refPriceRaw * getRate(pos.type))

                            return (
                                <React.Fragment key={pos.symbol}>
                                <tr
                                    // Click en toda la fila = atajo de mouse; el control accesible es el botón del chevron
                                    onClick={() => isCash && setExpandedLiquidity(!expandedLiquidity)}
                                    className={`hover:bg-[var(--btn-bg-hover)] transition-colors duration-[var(--transition-base)] group ${isCash ? 'cursor-pointer' : ''}`}
                                >
                                    <td className="px-1.5 py-3 md:p-4 font-bold text-white uppercase flex items-center gap-1.5 md:gap-3">
                                        {isCash ?
                                            <div className="w-6 h-6 md:w-8 md:h-8 rounded md:rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">$</div>
                                            : <AssetLogo symbol={pos.symbol} type={pos.type as 'STOCK' | 'CRYPTO' | 'FIAT'} className="w-6 h-6 md:w-8 md:h-8 rounded md:rounded-lg" />
                                        }
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span className="truncate max-w-[40px] md:max-w-none">{cleanDisplaySymbol(pos.symbol)}</span>
                                            {isCash && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.stopPropagation(); setExpandedLiquidity(!expandedLiquidity) }}
                                                    aria-expanded={expandedLiquidity}
                                                    aria-label={expandedLiquidity ? 'Ocultar detalle de liquidez' : 'Mostrar detalle de liquidez'}
                                                    className="touch-target rounded text-zinc-500 hover:text-zinc-300 focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                                                >
                                                    {expandedLiquidity ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                                </button>
                                            )}
                                            {isCash && (
                                                <button
                                                    type="button"
                                                    onClick={toggleLiquidityEditMode}
                                                    title={liquidityEditMode ? 'Salir de edición' : 'Editar liquidez por moneda'}
                                                    className={`normal-case inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-micro md:text-micro font-bold tracking-wide border transition duration-[var(--transition-base)] ${liquidityEditMode
                                                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                                        : 'bg-zinc-900/60 border-zinc-700/60 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30'
                                                        }`}
                                                >
                                                    {liquidityEditMode ? <Check className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
                                                    {liquidityEditMode ? 'Listo' : 'Editar'}
                                                </button>
                                            )}
                                            {isShortPos && (
                                                <span className="text-micro font-black px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 tracking-wider">SHORT</span>
                                            )}
                                            {posLeverage && posLeverage > 1 && (
                                                <span className="text-micro font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 tracking-wider">{posLeverage}x</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-1.5 py-3 md:p-4 text-right font-mono text-zinc-300">{isCash ? '-' : <PrivacyMask value={isShortPos ? String(Math.abs(pos.quantity)) : String(pos.quantity)} />}</td>
                                    <td className="px-1.5 py-3 md:p-4 text-right font-mono text-zinc-500">
                                        {isCash ? '-' : (
                                            <span className={`transition duration-300 ${hidePrecioProm ? 'filter blur-sm select-none' : ''}`}>
                                                {formatPrice(displayCost, currency)}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-1.5 py-3 md:p-4 text-right font-mono text-zinc-300">
                                        <div className="flex flex-col items-end gap-0.5">
                                            {isCash ? '1.00' : formatPrice(displayPriceFromMarket, currency)}
                                            {!isCash && posLiqPrice && (
                                                <span className={`text-micro font-bold px-1.5 py-0.5 rounded ${liqWarning ? 'bg-red-500/30 text-red-400 animate-pulse' : 'bg-zinc-800 text-zinc-500'}`}>
                                                    Liq: {formatPrice(posLiqPrice, currency)}
                                                </span>
                                            )}
                                            {!isCash && marketStateBadge && (
                                                <div className="flex items-center gap-1">
                                                    <span className={`text-micro font-bold px-1.5 py-0.5 rounded ${
                                                        marketStateBadge === 'PRE'
                                                            ? 'bg-amber-500/20 text-amber-400'
                                                            : 'bg-blue-500/20 text-blue-400'
                                                    }`}>
                                                        {marketStateBadge}
                                                    </span>
                                                    {refPrice && (
                                                        <span className="text-micro text-zinc-500">
                                                            {formatPrice(refPrice, currency)}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-1.5 py-3 md:p-4 text-right font-mono text-white font-bold">
                                        <PrivacyMask value={formatMoney(displayValue)} />
                                    </td>
                                    <td className={`px-1.5 py-3 md:p-4 text-right font-mono`}>
                                        <div className="flex flex-col items-end">
                                            <div className={pos.unrealizedPLPercent >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                                                {isCash ? '-' : <>{pos.unrealizedPLPercent >= 0 ? '+' : ''}{pos.unrealizedPLPercent?.toFixed(2)}%</>}
                                            </div>
                                            {!isCash && pos.unrealizedPL !== undefined && (
                                                <span className={`text-micro font-medium ${pos.unrealizedPL >= 0 ? 'text-emerald-400/70' : 'text-red-400/70'} mt-0.5`}>
                                                    <PrivacyMask value={`${pos.unrealizedPL > 0 ? '+' : ''}${formatMoney(pos.unrealizedPL)}`} />
                                                </span>
                                            )}
                                            {!isCash && !isRegularMarket && extendedChange !== undefined && (
                                                <span className={`text-micro font-medium ${extendedChange >= 0 ? 'text-emerald-400' : 'text-red-400'} mt-0.5`}>
                                                    {extendedChange >= 0 ? '+' : ''}{extendedChange.toFixed(2)}%
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                                {isCash && expandedLiquidity && pos.breakdown && pos.breakdown.map((bk: any) => {
                                    // bk = { symbol: 'USD' | 'ARS' | 'USDT' | etc, quantity: number (in original units, NET after buys/sells) }
                                    const isARS = bk.symbol === 'ARS';
                                    const displayQty = bk.quantity;

                                    // Calculate USD value of this breakdown item
                                    // USD/stablecoins: 1:1, ARS: divide by blue rate
                                    const blueRate = getRate('FIAT'); // blue rate for fiat
                                    const valueInUSD = isARS ? displayQty / blueRate : displayQty;
                                    const valueInARS = isARS ? displayQty : displayQty * blueRate;
                                    const displayValue = currency === 'USD' ? valueInUSD : valueInARS;

                                    const bkLabel = bk.symbol === 'CASH' || bk.symbol === 'USD' ? 'Dólares (USD)' : bk.symbol === 'ARS' ? 'Pesos Argentinos (ARS)' : bk.symbol
                                    const isEditing = editingSymbol === bk.symbol
                                    const isSaving = savingSymbol === bk.symbol

                                    return (
                                        <tr key={bk.symbol} className="bg-zinc-900/40 border-l-2 border-emerald-500/30 group/edit">
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 pl-6 md:pl-12 font-medium text-zinc-400 capitalize flex items-center gap-2 text-xs">
                                                <div className={`w-1.5 h-1.5 rounded-full ${isARS ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
                                                {bkLabel}
                                            </td>
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 text-right font-mono text-zinc-500 text-micro md:text-sm">
                                                {isEditing ? (
                                                    <form
                                                        onSubmit={(e) => saveLiquidity(e, bk.symbol, displayQty)}
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="flex items-center justify-end gap-1"
                                                    >
                                                        <input
                                                            autoFocus
                                                            type="number"
                                                            step="any"
                                                            value={editValue}
                                                            onChange={(e) => setEditValue(e.target.value)}
                                                            onKeyDown={(e) => { if (e.key === 'Escape') cancelEditingLiquidity() }}
                                                            disabled={isSaving}
                                                            className="w-24 md:w-32 bg-zinc-950/80 border border-emerald-500/40 rounded-md px-2 py-1 text-right font-mono text-white text-micro md:text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                        />
                                                        <span className="text-zinc-500 text-micro font-bold">{bk.symbol}</span>
                                                    </form>
                                                ) : (
                                                    <PrivacyMask value={`${Math.abs(displayQty).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${bk.symbol}`} />
                                                )}
                                            </td>
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 text-right text-xs"></td>
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 text-right text-xs"></td>
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 text-right font-mono font-bold text-zinc-300 text-micro md:text-sm">
                                                <PrivacyMask value={formatMoney(displayValue)} />
                                            </td>
                                            <td className="px-1.5 py-2 md:px-4 md:py-2 text-right">
                                                {isEditing ? (
                                                    <div className="flex items-center justify-end gap-1">
                                                        {isSaving ? (
                                                            <Loader2 className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                                                        ) : (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => saveLiquidity(e, bk.symbol, displayQty)}
                                                                    title="Guardar ajuste"
                                                                    className="touch-target w-6 h-6 flex items-center justify-center rounded-md text-emerald-400 hover:bg-emerald-500/15 transition-colors"
                                                                >
                                                                    <Check className="w-3.5 h-3.5" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={cancelEditingLiquidity}
                                                                    title="Cancelar"
                                                                    className="touch-target w-6 h-6 flex items-center justify-center rounded-md text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-colors"
                                                                >
                                                                    <X className="w-3.5 h-3.5" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={(e) => startEditingLiquidity(e, bk.symbol, displayQty)}
                                                        title="Editar saldo"
                                                        className={`w-6 h-6 flex items-center justify-center rounded-md hover:bg-emerald-500/15 hover:text-emerald-400 transition ${liquidityEditMode
                                                            ? 'opacity-100 text-emerald-400/70'
                                                            : 'text-zinc-500 opacity-0 group-hover/edit:opacity-100 max-md:opacity-60'
                                                            }`}
                                                    >
                                                        <Pencil className="w-3 h-3" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                                </React.Fragment>
                            )
                        })}
                        {filteredAndSorted.length === 0 && (
                            <tr>
                                <td colSpan={6} className="text-center text-zinc-500 py-8 text-sm">
                                    No hay activos en esta categoría
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
})
