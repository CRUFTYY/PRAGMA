'use client'

import { useState } from 'react'
import AddTransactionForm from '@/components/dashboard/add-transaction-form'
import TransferForm from '@/components/dashboard/transfer-form'
import { ArrowLeftRight, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tab = 'transaction' | 'transfer'

interface AddTransactionPageClientProps {
    symbol?: string
    isPro: boolean
    thesesCount: number
}

export function AddTransactionPageClient({ symbol, isPro, thesesCount }: AddTransactionPageClientProps) {
    const [tab, setTab] = useState<Tab>('transaction')

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white">Gestión de Transacciones</h1>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-zinc-900/60 border border-zinc-800/50 rounded-2xl w-fit">
                <button
                    onClick={() => setTab('transaction')}
                    className={cn(
                        "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all",
                        tab === 'transaction'
                            ? "bg-white text-black shadow-sm"
                            : "text-zinc-400 hover:text-zinc-200"
                    )}
                >
                    <Plus className="w-4 h-4" />
                    Nueva Operación
                </button>
                <button
                    onClick={() => setTab('transfer')}
                    className={cn(
                        "flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all",
                        tab === 'transfer'
                            ? "bg-white text-black shadow-sm"
                            : "text-zinc-400 hover:text-zinc-200"
                    )}
                >
                    <ArrowLeftRight className="w-4 h-4" />
                    Transferir
                </button>
            </div>

            {tab === 'transaction'
                ? (
                    <AddTransactionForm
                        initialSymbol={symbol}
                        isPro={isPro}
                        thesesCount={thesesCount}
                    />
                )
                : <TransferForm />
            }
        </div>
    )
}
