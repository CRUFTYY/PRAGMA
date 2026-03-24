'use client'

import AddTransactionForm from '@/components/dashboard/add-transaction-form'
import { useSearchParams } from 'next/navigation'

export default function AddTransactionPage() {
    const searchParams = useSearchParams()
    const symbol = searchParams.get('symbol') || undefined

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold tracking-tight text-white">Gestión de Transacciones</h1>
            <AddTransactionForm initialSymbol={symbol} />
        </div>
    )
}
