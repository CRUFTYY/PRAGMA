'use client'

import { createClient } from '@/lib/supabase'
import { DeleteConfirmation } from '@/components/ui/delete-confirmation'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'

export function TransactionDeleteButton({ id }: { id: string }) {
    const supabase = createClient()
    const router = useRouter()

    const handleDelete = async () => {
        const { error } = await supabase.from('transactions').delete().eq('id', id)
        if (error) {
            toast.error('Error al eliminar transacción: ' + error.message)
        } else {
            router.refresh()
        }
    }

    return (
        <DeleteConfirmation
            title="¿Eliminar Transacción?"
            description="Esta acción eliminará este registro permanentemente. Tu saldo y métricas se recalcularán automáticamente."
            onConfirm={handleDelete}
            trigger={
                <button aria-label="Eliminar operación" className="p-2 text-zinc-500 hover:text-red-500 transition-colors rounded-lg hover:bg-red-500/10">
                    <Trash2 className="w-4 h-4" />
                </button>
            }
        />
    )
}
