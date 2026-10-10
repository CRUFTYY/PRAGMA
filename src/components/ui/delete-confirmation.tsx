'use client'

import { useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Trash2, AlertTriangle, X } from 'lucide-react'

interface DeleteConfirmationProps {
    title: string
    description: string
    onConfirm: () => Promise<void>
    trigger?: React.ReactNode
}

/**
 * Destructive-action confirmation (alert dialog semantics): focus starts on
 * "Cancelar", Escape and the scrim cancel, focus returns to the trigger.
 */
export function DeleteConfirmation({ title, description, onConfirm, trigger }: DeleteConfirmationProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const handleConfirm = async () => {
        setIsDeleting(true)
        try {
            await onConfirm()
            setIsOpen(false)
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => { if (!isDeleting) setIsOpen(open) }}>
            <DialogPrimitive.Trigger asChild>
                {trigger ? (
                    <span className="inline-flex cursor-pointer">{trigger}</span>
                ) : (
                    <button
                        type="button"
                        aria-label={title}
                        className="touch-target p-[var(--space-2)] text-[var(--text-tertiary)] hover:text-red-400 transition-colors duration-[var(--transition-base)] rounded-md"
                    >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                )}
            </DialogPrimitive.Trigger>

            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/80 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
                <DialogPrimitive.Content
                    role="alertdialog"
                    onOpenAutoFocus={(e) => {
                        // Safe default: focus "Cancelar", never the destructive button
                        e.preventDefault()
                        const el = (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>('[data-cancel]')
                        el?.focus()
                    }}
                    className="fixed left-1/2 top-1/2 z-[100] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 bg-zinc-950 border border-red-500/20 rounded-[var(--widget-radius)] p-[var(--space-6)] shadow-[var(--shadow-xl)] outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-200"
                >
                    <DialogPrimitive.Close
                        aria-label="Cerrar"
                        disabled={isDeleting}
                        className="touch-target absolute top-[var(--space-4)] right-[var(--space-4)] p-1 rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors duration-[var(--transition-base)]"
                    >
                        <X className="w-5 h-5" aria-hidden="true" />
                    </DialogPrimitive.Close>

                    <div className="flex flex-col items-center text-center space-y-[var(--space-4)]">
                        <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 mb-[var(--space-2)]" aria-hidden="true">
                            <AlertTriangle className="w-6 h-6" />
                        </div>

                        <DialogPrimitive.Title className="text-xl font-bold text-[var(--text-primary)] mb-0">{title}</DialogPrimitive.Title>
                        <DialogPrimitive.Description className="text-[var(--text-secondary)] text-sm leading-relaxed">
                            {description}
                        </DialogPrimitive.Description>

                        <div className="grid grid-cols-2 gap-[var(--space-3)] w-full mt-[var(--space-6)]">
                            <DialogPrimitive.Close
                                data-cancel
                                disabled={isDeleting}
                                className="w-full min-h-11 bg-[var(--btn-bg-hover)] hover:bg-[var(--btn-bg-active)] text-[var(--text-primary)] font-semibold rounded-[var(--widget-radius)] transition-colors duration-[var(--transition-base)] disabled:opacity-60"
                            >
                                Cancelar
                            </DialogPrimitive.Close>
                            <button
                                type="button"
                                onClick={handleConfirm}
                                disabled={isDeleting}
                                aria-busy={isDeleting}
                                className="w-full min-h-11 bg-red-600 hover:bg-red-700 text-white font-bold rounded-[var(--widget-radius)] transition-colors duration-[var(--transition-base)] flex items-center justify-center gap-[var(--space-2)] disabled:opacity-70"
                            >
                                {isDeleting ? 'Eliminando…' : 'Sí, eliminar'}
                            </button>
                        </div>
                    </div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    )
}
