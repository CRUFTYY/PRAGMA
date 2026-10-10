'use client'

import { useEffect, useState, useTransition } from 'react'
import { Target, ShieldAlert, X, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/finance'
import {
    listPositionOrdersAction,
    cancelPositionOrderAction,
    type SerializedPositionOrder,
} from '@/app/dashboard/positions/orders-actions'

interface Props {
    symbol: string
    portfolioId?: string
    /** Disparador para refrescar tras crear nuevas órdenes externamente. */
    refreshKey?: number
}

export function ActiveOrdersList({ symbol, portfolioId, refreshKey = 0 }: Props) {
    const [orders, setOrders] = useState<SerializedPositionOrder[] | null>(null)
    const [, startCancel] = useTransition()

    useEffect(() => {
        let cancelled = false
        listPositionOrdersAction({ symbol, portfolioId, activeOnly: true })
            .then(rows => { if (!cancelled) setOrders(rows) })
            .catch(() => { if (!cancelled) setOrders([]) })
        return () => { cancelled = true }
    }, [symbol, portfolioId, refreshKey])

    if (orders === null) {
        return (
            <div className="flex items-center justify-center py-4 text-zinc-500">
                <Loader2 className="w-4 h-4 animate-spin" />
            </div>
        )
    }

    if (orders.length === 0) {
        return (
            <div className="text-center py-3 text-micro text-zinc-500 border border-dashed border-zinc-800/60 rounded-xl">
                No hay TP/SL activos para este activo.
            </div>
        )
    }

    const handleCancel = (id: string) => {
        startCancel(async () => {
            try {
                await cancelPositionOrderAction(id)
                setOrders(prev => prev ? prev.filter(o => o.id !== id) : prev)
                toast.success('Orden cancelada')
            } catch (e) {
                toast.error(e instanceof Error ? e.message : 'No se pudo cancelar')
            }
        })
    }

    return (
        <div className="space-y-1.5">
            {orders.map(o => {
                const isTp = o.kind === 'TAKE_PROFIT'
                return (
                    <div
                        key={o.id}
                        className={cn(
                            'flex items-center gap-3 px-3 py-2 rounded-xl border',
                            isTp
                                ? 'bg-emerald-500/[0.04] border-emerald-500/15'
                                : 'bg-red-500/[0.04] border-red-500/15'
                        )}
                    >
                        <div className={cn(
                            'shrink-0 p-1.5 rounded-lg',
                            isTp ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
                        )}>
                            {isTp ? <Target className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={cn(
                                'text-micro font-black uppercase tracking-widest',
                                isTp ? 'text-emerald-300' : 'text-red-300'
                            )}>
                                {isTp ? 'TP' : 'SL'} #{o.level} · {o.close_percentage}%
                            </p>
                            <p className="text-xs font-mono tabular-nums text-white truncate">
                                {formatCurrency(o.trigger_price)}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleCancel(o.id)}
                            className="touch-target p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            aria-label="Cancelar orden"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )
            })}
        </div>
    )
}

export function OrderStatusIcon({ status }: { status: SerializedPositionOrder['status'] }) {
    if (status === 'TRIGGERED') return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
    if (status === 'FAILED') return <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
    return null
}
