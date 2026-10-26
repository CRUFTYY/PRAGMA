import { AddTransactionPageClient } from '@/app/dashboard/transactions/add/client'

export default async function MockAddTransactionPage({
    searchParams,
}: {
    searchParams: Promise<{ symbol?: string }>
}) {
    const { symbol } = await searchParams

    // Demo: el formulario se muestra completo como en la cuenta PRO. No guarda nada: la demo no tiene sesión.
    return <AddTransactionPageClient symbol={symbol} isPro thesesCount={4} />
}
