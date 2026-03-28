'use client'

import React, { useState, useTransition } from 'react'
import { Plus, ArrowUpRight, ArrowDownRight, History, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { closePositionAction, getMarketPriceAction } from '@/app/dashboard/positions/actions'
import { SerializedAssetPosition } from '@/lib/finance'

interface Props {
    symbol: string
    position?: SerializedAssetPosition
    portfolioId?: string
}

export function OperationToolbar({ symbol, position, portfolioId }: Props) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleQuickSell = async () => {
        if (!portfolioId || portfolioId === 'global') {
            alert('Selecciona un portafolio específico para realizar operaciones.')
            return
        }
        if (!position || position.quantity <= 0) {
            alert('No tienes posición activa para vender.')
            return
        }

        const confirmSell = confirm(`¿Estás seguro de que quieres vender TODA tu posición de ${symbol} (${position.quantity} nominales) al precio de mercado?`)
        if (!confirmSell) return

        try {
            const price = await getMarketPriceAction(symbol)
            if (!price) throw new Error('No se pudo obtener el precio de mercado')

            startTransition(() => {
                closePositionAction(portfolioId, symbol, position.quantity, price, position.type)
                    .then(() => {
                        router.refresh()
                        alert('Posición cerrada con éxito.')
                    })
            })
        } catch (e: any) {
            alert(e.message)
        }
    }

    return (
        <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-white/5">
            <Link
                href={`/dashboard/transactions/add?symbol=${symbol}&type=BUY`}
                className="flex-1 min-w-[140px] py-4 rounded-2xl bg-[#00ffa3] text-[#050505] font-black text-sm flex items-center justify-center gap-2 hover:bg-[#00e08f] transition-all active:scale-95 shadow-[0_0_20px_rgba(0,255,163,0.2)]"
            >
                <ArrowUpRight className="w-4 h-4" />
                Comprar
            </Link>

            <button
                disabled={!position || position.quantity <= 0 || isPending}
                onClick={handleQuickSell}
                className="flex-1 min-w-[140px] py-4 rounded-2xl bg-rose-600/10 border border-rose-500/20 text-rose-500 font-bold text-sm flex items-center justify-center gap-2 hover:bg-rose-500/20 transition-all active:scale-95 disabled:opacity-30 disabled:grayscale"
            >
                {isPending ? 'Procesando...' : (
                    <>
                        <ArrowDownRight className="w-4 h-4" />
                        Vender Todo
                    </>
                )}
            </button>

            <Link
                href={`/dashboard/transactions/add?symbol=${symbol}`}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-95"
                title="Nueva Operación"
            >
                <Plus className="w-5 h-5" />
            </Link>

            <Link
                href={`/dashboard/positions`}
                className="p-4 rounded-2xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-95 ml-auto"
                title="Ver todas las posiciones"
            >
                <History className="w-5 h-5" />
            </Link>
        </div>
    )
}
