'use client'

import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { SerializedAssetPosition } from '@/lib/finance'

interface PdfReportTemplateProps {
    netWorth: number
    totalCost: number
    globalROI: number
    globalUnrealizedPL: number
    currency: 'USD' | 'ARS'
    positions: SerializedAssetPosition[]
    portfolioName?: string
}

export function PdfReportTemplate({
    netWorth,
    totalCost,
    globalROI,
    globalUnrealizedPL,
    currency,
    positions,
    portfolioName
}: PdfReportTemplateProps) {
    const isARS = currency === 'ARS'
    const currencySymbol = isARS ? '$' : 'USD'

    // Format helpers matching the app's standards
    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat(isARS ? 'es-AR' : 'en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(val)
    }

    const formatPercent = (val: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'percent',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
            signDisplay: 'always'
        }).format(val / 100)
    }

    const today = format(new Date(), "d 'de' MMMM, yyyy", { locale: es })

    const sortedPositions = [...positions].sort((a, b) => {
        const valA = a.currentValue || a.totalCost || 0
        const valB = b.currentValue || b.totalCost || 0
        return valB - valA
    })

    return (
        <div aria-hidden="true" style={{
            position: 'absolute',
            width: 0,
            height: 0,
            overflow: 'hidden',
            pointerEvents: 'none'
        }}>
            <div
                id="pdf-report-payload"
                style={{
                    width: '1000px',
                    // PRAGMA.investments Dark Theme styling
                    backgroundColor: '#09090b',
                    color: '#fafafa', // zinc-50
                    fontFamily: 'var(--font-hanken), system-ui, sans-serif'
                }}
            >
                <div className="p-10 space-y-8">

                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-zinc-800 pb-6">
                        <div className="flex items-center gap-4">
                            {/* Inline PRAGMA.investments Logo to avoid cross-origin fetching failures in html-to-image */}
                            <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect width="100" height="100" rx="24" fill="#000" />
                                <path d="M35 70L55 30H65L45 70H35Z" fill="#22c55e" />
                                <rect x="32" y="30" width="12" height="12" fill="white" />
                            </svg>
                            <div>
                                <h1 className="text-3xl font-black tracking-tight text-white flex items-baseline" style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                                    PRAGMA.investments
                                </h1>
                                <p className="text-sm font-medium tracking-widest text-zinc-400 uppercase mt-1">
                                    Reporte Ejecutivo {portfolioName ? `- ${portfolioName}` : ''}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-medium text-zinc-300">{today}</p>
                        </div>
                    </div>

                    {/* KPI Summary Row */}
                    <div className="grid grid-cols-4 gap-4">
                        <div className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Valor Total</p>
                            <p className="text-2xl font-bold text-white">{formatCurrency(netWorth)}</p>
                        </div>

                        <div className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Costo Original</p>
                            <p className="text-2xl font-bold text-white">{formatCurrency(totalCost)}</p>
                        </div>

                        <div className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Retorno (ROI)</p>
                            <p className={`text-2xl font-bold ${globalROI >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {formatPercent(globalROI)}
                            </p>
                        </div>

                        <div className="p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">P&L No Realizado</p>
                            <p className={`text-2xl font-bold ${globalUnrealizedPL >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {globalUnrealizedPL >= 0 ? '+' : ''}{formatCurrency(globalUnrealizedPL)}
                            </p>
                        </div>
                    </div>

                    {/* Portfolio Composition Table */}
                    <div className="mt-8">
                        <h2 className="text-lg font-bold text-zinc-100 mb-4 border-b border-zinc-800 pb-2">Composición del Portafolio</h2>

                        <table className="w-full text-sm text-left">
                            <thead className="bg-zinc-900">
                                <tr>
                                    <th className="px-4 py-3 font-semibold text-zinc-400 rounded-tl-lg">Activo</th>
                                    <th className="px-4 py-3 font-semibold text-zinc-400 text-right">Cantidad</th>
                                    <th className="px-4 py-3 font-semibold text-zinc-400 text-right">Costo Total</th>
                                    <th className="px-4 py-3 font-semibold text-zinc-400 text-right">Valor Actual</th>
                                    <th className="px-4 py-3 font-semibold text-zinc-400 text-right rounded-tr-lg">Retorno</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/50">
                                {sortedPositions.length > 0 ? (
                                    sortedPositions.map((pos) => {
                                        const isLiquidity = pos.type.toLowerCase() === 'fiat' || pos.symbol.toLowerCase() === 'liquidez' || pos.symbol === 'ARS' || pos.symbol === 'USD'
                                        // Calculate individual metrics safely
                                        const cost = pos.totalCost || 0
                                        const value = pos.currentValue || cost // Fallback to cost if no live value yet
                                        const roi = cost > 0 ? ((value - cost) / cost) * 100 : 0

                                        return (
                                            <tr key={pos.symbol} className="hover:bg-zinc-800/50">
                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-white">{pos.symbol}</div>
                                                    <div className="text-xs text-zinc-500">{pos.type}</div>
                                                </td>
                                                <td className="px-4 py-3 text-right font-medium text-zinc-300">
                                                    {pos.quantity.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 6 })}
                                                </td>
                                                <td className="px-4 py-3 text-right text-zinc-300">
                                                    {isLiquidity ? '-' : formatCurrency(cost)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-medium text-white">
                                                    {formatCurrency(value)}
                                                </td>
                                                <td className={`px-4 py-3 text-right font-bold ${isLiquidity ? 'text-zinc-500' : (roi >= 0 ? 'text-emerald-500' : 'text-red-500')}`}>
                                                    {isLiquidity ? '-' : formatPercent(roi)}
                                                </td>
                                            </tr>
                                        )
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-8 text-center text-zinc-500 italic">
                                            No hay activos en el portafolio.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer Note */}
                    <div className="mt-12 pt-6 pb-12 border-t border-zinc-800 text-center">
                        <p className="text-xs text-zinc-500 mb-2">
                            © {new Date().getFullYear()} PRAGMA.investments. Todos los derechos reservados.
                        </p>
                        <p className="text-micro text-zinc-500 max-w-3xl mx-auto">
                            Este reporte es generado confidencialmente por PRAGMA.investments. Los valores de mercado pueden haber variado desde la fecha y hora de generación.
                            Los precios de criptomonedas y CEDEARs se convierten a moneda local según los tipos de cambio interbancarios o MEP/CCL aplicables en el momento del reporte.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    )
}
