import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Trash2, AlertTriangle, X } from 'lucide-react'

interface DeleteConfirmationProps {
    title: string
    description: string
    onConfirm: () => Promise<void>
    trigger?: React.ReactNode
}

export function DeleteConfirmation({ title, description, onConfirm, trigger }: DeleteConfirmationProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleConfirm = async () => {
        setIsDeleting(true)
        await onConfirm()
        setIsDeleting(false)
        setIsOpen(false)
    }

    if (!isOpen) {
        return (
            <div onClick={() => setIsOpen(true)} className="cursor-pointer">
                {trigger || <button className="p-2 text-zinc-500 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>}
            </div>
        )
    }

    if (!mounted) return null

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-stone-900 border border-red-500/20 rounded-2xl p-6 shadow-2xl scale-100 animate-in zoom-in-95 duration-200 relative mx-4">
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-2">
                        <AlertTriangle className="w-6 h-6" />
                    </div>

                    <h3 className="text-xl font-bold text-white">{title}</h3>
                    <p className="text-zinc-400 text-sm leading-relaxed">
                        {description}
                    </p>

                    <div className="grid grid-cols-2 gap-3 w-full mt-6">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-full py-3 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl transition-colors"
                            disabled={isDeleting}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Eliminando...' : 'Sí, Eliminar'}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    )
}
