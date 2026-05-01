'use client'

import { useState, useRef } from 'react'
import { CloudUpload, Check, AlertCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface DragDropZoneProps {
    onFileSelected: (file: File) => void
    isLoading?: boolean
}

export function DragDropZone({ onFileSelected, isLoading }: DragDropZoneProps) {
    const [isDragging, setIsDragging] = useState(false)
    const [fileName, setFileName] = useState<string | null>(null)
    const [fileError, setFileError] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const files = e.dataTransfer.files
        if (files.length > 0) {
            validateAndSelectFile(files[0])
        }
    }

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files
        if (files && files.length > 0) {
            validateAndSelectFile(files[0])
        }
    }

    const validateAndSelectFile = (file: File) => {
        if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
            setFileError('Solo archivos CSV permitidos.')
            return
        }
        setFileError(null)
        setFileName(file.name)
        onFileSelected(file)
    }

    return (
        <div className="space-y-2">
        {fileError && (
            <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {fileError}
            </div>
        )}
        <div
            className={`
                relative border-2 border-dashed rounded-[var(--widget-radius)] p-[var(--card-padding-lg)] transition-all duration-[var(--transition-base)]
                flex flex-col items-center justify-center text-center cursor-pointer
                ${isDragging
                    ? 'border-blue-500 bg-blue-500/10 scale-[1.02]'
                    : fileError
                        ? 'border-red-500/40 bg-red-500/5'
                        : 'border-[var(--btn-border-default)] hover:border-[var(--btn-border-hover)] bg-[var(--btn-bg-disabled)] hover:bg-[var(--btn-bg-hover)]'
                }
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
        >
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".csv"
                onChange={handleFileInput}
            />

            <AnimatePresence mode="wait">
                {fileName ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center"
                    >
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-4">
                            <Check className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-1">{fileName}</h3>
                        <p className="text-[var(--text-secondary)] text-sm">Listo para procesar</p>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex flex-col items-center"
                    >
                        <div className={`
                            w-16 h-16 rounded-2xl flex items-center justify-center mb-[var(--space-6)] transition-colors duration-[var(--transition-base)]
                            ${isDragging ? 'bg-blue-500 text-white' : 'bg-[var(--widget-header-bg)] text-[var(--text-tertiary)] group-hover:text-white'}
                        `}>
                            <CloudUpload className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2">
                            Arrastra tu CSV acá
                        </h3>
                        <p className="text-[var(--text-secondary)] text-sm max-w-[200px]">
                            Soporta archivos de Binance, IBKR o nuestra plantilla genérica.
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
        </div>
    )
}
