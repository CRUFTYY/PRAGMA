import AddTransactionForm from '@/components/dashboard/add-transaction-form'

export default function AddTransactionPage() {
    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold tracking-tight text-white">Gestión de Transacciones</h1>
            <AddTransactionForm />
        </div>
    )
}
