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
                {trigger || <button className="p-[var(--space-2)] text-[var(--text-tertiary)] hover:text-red-500 transition-colors duration-[var(--transition-base)]"><Trash2 className="w-4 h-4" /></button>}
            </div>
        )
    }

    if (!mounted) return null

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--app-bg)]/95 backdrop-blur-md animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[var(--widget-bg)] border border-red-500/20 rounded-[var(--widget-radius)] p-[var(--space-6)] shadow-[var(--shadow-xl)] scale-100 animate-in zoom-in-95 duration-200 relative mx-[var(--space-4)]">
                <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-[var(--space-4)] right-[var(--space-4)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors duration-[var(--transition-base)]"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center space-y-[var(--space-4)]">
                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mb-[var(--space-2)]">
                        <AlertTriangle className="w-6 h-6" />
                    </div>

                    <h3 className="text-xl font-bold text-[var(--text-primary)]">{title}</h3>
                    <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                        {description}
                    </p>

                    <div className="grid grid-cols-2 gap-[var(--space-3)] w-full mt-[var(--space-6)]">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-full py-[var(--space-3)] bg-[var(--btn-bg-hover)] hover:bg-[var(--btn-bg-active)] text-[var(--text-primary)] font-semibold rounded-[var(--widget-radius)] transition-colors duration-[var(--transition-base)]"
                            disabled={isDeleting}
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="w-full py-[var(--space-3)] bg-red-600 hover:bg-red-700 text-white font-bold rounded-[var(--widget-radius)] transition-colors duration-[var(--transition-base)] flex items-center justify-center gap-[var(--space-2)]"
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
