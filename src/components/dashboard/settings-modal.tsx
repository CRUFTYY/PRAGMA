'use client'

import { useState, useEffect } from 'react'
import { X, Shield, Activity, Sparkles, CheckCircle2, RefreshCw, XCircle, Trash2, CheckSquare, Download, Loader2, Eye, EyeOff, AlertTriangle, Building2, DollarSign } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { toggleTelemetry, deleteAccount, cancelSubscription } from '@/app/actions'
import { sileo as toast } from 'sileo'
import { useSettings } from '@/context/price-context'
import { fetchExportData, downloadJSON, downloadCSV } from '@/lib/data-management'
import { checkImportDuplicates, syncImportedTransactions } from '@/app/import-actions'

interface SettingsModalProps {
    isOpen: boolean
    onClose: () => void
    profile: any
}

type Tab = 'general' | 'subscription' | 'data' | 'danger'

const FX_OPTIONS = [
    { value: 'blue',    label: 'Dólar Blue' },
    { value: 'mep',     label: 'Dólar MEP' },
    { value: 'ccl',     label: 'Dólar CCL' },
    { value: 'oficial', label: 'Dólar Oficial' },
    { value: 'cripto',  label: 'Dólar Cripto' },
]

const BROKER_OPTIONS = [
    { value: 'pragma', label: 'Pragma Export (JSON/CSV)' },
    { value: 'iol',    label: 'IOL Invertir' },
    { value: 'balanz', label: 'Balanz' },
    { value: 'ppi',    label: 'Portfolio Personal (PPI)' },
]

export function GlobalSettingsModal({ isOpen, onClose, profile }: SettingsModalProps) {
    const [activeTab, setActiveTab] = useState<Tab>('general')

    const { refreshInterval, setRefreshInterval, privacyMode, togglePrivacyMode, preferredFx, setPreferredFx } = useSettings()
    const [telemetry, setTelemetry] = useState(profile?.telemetry_enabled ?? true)

    // UI states
    const [loading, setLoading] = useState(false)
    const [cancelling, setCancelling] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [termsAccepted, setTermsAccepted] = useState(false)
    const [deleteConfirmText, setDeleteConfirmText] = useState('')
    const [showCancelConfirm, setShowCancelConfirm] = useState(false)

    // Import states
    const [importFile, setImportFile] = useState<File | null>(null)
    const [importRecordPreview, setImportRecordPreview] = useState<number | null>(null)
    const [importBroker, setImportBroker] = useState('pragma')
    const [parsedData, setParsedData] = useState<any[] | null>(null)
    const [analyzing, setAnalyzing] = useState(false)
    const [importing, setImporting] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [isConflictOpen, setIsConflictOpen] = useState(false)
    const [conflictStats, setConflictStats] = useState({ validCount: 0, duplicateCount: 0 })

    const handleSetPreferredFx = (val: string) => {
        setPreferredFx(val)
        toast.success({ title: `Tipo de cambio: ${FX_OPTIONS.find(o => o.value === val)?.label}` })
    }

    const handleToggleTelemetry = async () => {
        const nextValue = !telemetry
        setTelemetry(nextValue)
        setLoading(true)
        try {
            await toggleTelemetry(nextValue)
            toast.success({ title: nextValue ? 'Telemetría Activada' : 'Telemetría Desactivada' })
        } catch (e) {
            setTelemetry(!nextValue)
            toast.error({ title: 'Error al actualizar preferencias' })
        } finally {
            setLoading(false)
        }
    }

    const handleCancelSubscription = async () => {
        setShowCancelConfirm(false)
        setCancelling(true)
        try {
            await toast.promise(cancelSubscription(), {
                loading: { title: 'Cancelando suscripción...' },
                success: { title: 'Suscripción cancelada.' },
                error: (e: any) => ({ title: e.message || 'Error al cancelar' })
            })
            window.location.reload()
        } catch (e) { } finally {
            setCancelling(false)
        }
    }

    const handleUpgradePro = async () => {
        if (!(window as any).MercadoPago) {
            toast.error({ title: 'MercadoPago no cargó correctamente.' })
            return
        }
        setLoading(true)
        try {
            const checkoutPromise = (async () => {
                const res = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ plan: 'monthly' })
                })
                if (!res.ok) throw new Error('Error en el servidor de checkout')
                const { init_point } = await res.json()
                if (init_point) return init_point
                throw new Error('No se recibió el punto de inicio')
            })()

            const init_point = await toast.promise(checkoutPromise, {
                loading: { title: 'Generando link seguro...' },
                success: { title: 'Redirigiendo a MercadoPago...' },
                error: (e: any) => ({ title: e.message || 'Error conectando' })
            })
            if (init_point) window.location.href = init_point
        } catch (e) { } finally {
            setLoading(false)
        }
    }

    const handleDeleteAccount = async () => {
        if (!termsAccepted || deleteConfirmText !== 'ELIMINAR') return
        setDeleting(true)
        try {
            await toast.promise(deleteAccount(), {
                loading: { title: 'Eliminando registros...' },
                success: { title: 'Cuenta eliminada. Redirigiendo...' },
                error: { title: 'Ocurrió un error. Intenta de nuevo.' }
            })
            window.location.href = '/'
        } catch (e) { setDeleting(false) }
    }

    const handleExportJSON = async () => {
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadJSON(data, `pragma_export_${new Date().toISOString().split('T')[0]}.json`)
            })(), {
                loading: { title: 'Generando JSON...' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando JSON' }
            })
        } catch (e) {}
    }

    const handleExportCSV = async () => {
        try {
            await toast.promise((async () => {
                const data = await fetchExportData()
                downloadCSV(data, `pragma_export_${new Date().toISOString().split('T')[0]}.csv`)
            })(), {
                loading: { title: 'Generando CSV...' },
                success: { title: 'Exportación completada' },
                error: { title: 'Error exportando CSV' }
            })
        } catch (e) {}
    }

    if (!isOpen) return null

    const parseCSV = (text: string) => {
        const lines = text.trim().split('\n')
        if (lines.length < 2) throw new Error("Archivo CSV vacío o sin cabeceras")

        const parseLine = (line: string) => {
            const result = []
            let startValueBndry = 0
            let insideQuotes = false
            for (let i = 0; i < line.length; i++) {
                if (line[i] === '"') insideQuotes = !insideQuotes
                else if (line[i] === ',' && !insideQuotes) {
                    let val = line.substring(startValueBndry, i)
                    if (val.startsWith('"') && val.endsWith('"')) val = val.substring(1, val.length - 1)
                    result.push(val)
                    startValueBndry = i + 1
                }
            }
            let val = line.substring(startValueBndry)
            if (val.startsWith('"') && val.endsWith('"')) val = val.substring(1, val.length - 1)
            result.push(val)
            return result
        }

        const headers = parseLine(lines[0])
        return lines.slice(1).map(line => {
            const values = parseLine(line)
            const obj: any = {}
            headers.forEach((h, i) => obj[h] = values[i])
            return obj
        })
    }

    const previewFileRecords = async (file: File) => {
        try {
            const text = await file.text()
            if (file.name.endsWith('.csv')) {
                const lines = text.trim().split('\n').filter(l => l.trim())
                setImportRecordPreview(Math.max(0, lines.length - 1))
            } else if (file.name.endsWith('.json')) {
                const data = JSON.parse(text)
                setImportRecordPreview(Array.isArray(data) ? data.length : null)
            }
        } catch {
            setImportRecordPreview(null)
        }
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0]
            setImportFile(file)
            setParsedData(null)
            await previewFileRecords(file)
            toast.success({ title: `Archivo ${file.name} cargado.` })
        }
    }

    const handleClearFile = () => {
        setImportFile(null)
        setParsedData(null)
        setImportRecordPreview(null)
    }

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault()
        setIsDragging(false)
    }

    const handleDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault()
        setIsDragging(false)
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0]
            if (file.name.endsWith('.json') || file.name.endsWith('.csv')) {
                setImportFile(file)
                setParsedData(null)
                await previewFileRecords(file)
                toast.success({ title: `Archivo ${file.name} soltado con éxito.` })
            } else {
                toast.error({ title: "Formato inválido", description: "Solo aceptamos .json o .csv" })
            }
        }
    }

    const handleAnalyzeImport = async () => {
        if (!importFile) return
        setAnalyzing(true)
        try {
            const text = await importFile.text()
            let data = []
            if (importFile.name.endsWith('.json')) {
                data = JSON.parse(text)
            } else if (importFile.name.endsWith('.csv')) {
                data = parseCSV(text)
            } else {
                throw new Error("Formato no soportado, usa .json o .csv")
            }

            if (!Array.isArray(data) || data.length === 0) throw new Error("El archivo no contiene un arreglo de transacciones válido.")

            setParsedData(data)

            const stats = await checkImportDuplicates(data)
            setConflictStats(stats)

            if (stats.duplicateCount > 0) {
                setIsConflictOpen(true)
            } else {
                await executeImport('force')
            }
        } catch (e: any) {
            toast.error({ title: "Error leyendo archivo", description: e.message })
            setImportFile(null)
            setParsedData(null)
            setImportRecordPreview(null)
        } finally {
            setAnalyzing(false)
        }
    }

    const executeImport = async (resolution: 'skip' | 'force') => {
        if (!parsedData) return
        setImporting(true)
        setIsConflictOpen(false)
        try {
            const res = await toast.promise(syncImportedTransactions(parsedData, resolution), {
                loading: { title: 'Sincronizando operaciones en la nube...' },
                success: { title: 'Importación Completada.' },
                error: { title: 'Fallo crítico al inyectar operaciones.' }
            })
            setImportFile(null)
            setParsedData(null)
            setImportRecordPreview(null)
            toast.success({ title: `Se han importado ${res.inserted} operaciones.` })
        } catch (e) {
        } finally {
            setImporting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-4xl bg-[#0A0A0B] border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[500px]"
            >
                {/* Close Button Mobile */}
                <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors z-50 md:hidden">
                    <X className="w-5 h-5" />
                </button>

                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 bg-zinc-900/50 border-b md:border-b-0 md:border-r border-white/5 p-6 flex flex-col gap-2 relative">
                    <h2 className="text-xl font-black text-white mb-6 uppercase tracking-widest hidden md:block">Configuración</h2>

                    <button
                        onClick={() => setActiveTab('general')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'general' ? 'bg-zinc-800 text-white shadow-sm border-white/5' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Shield className="w-4 h-4" />
                        Ajustes Generales
                    </button>

                    <button
                        onClick={() => setActiveTab('subscription')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'subscription' ? 'bg-blue-500/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)] border-blue-500/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Sparkles className="w-4 h-4" />
                        Suscripción PRO
                    </button>

                    <button
                        onClick={() => setActiveTab('data')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'data' ? 'bg-sky-500/10 text-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.1)] border-sky-500/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Download className="w-4 h-4" />
                        Gestión de Datos
                    </button>

                    <div className="md:mt-auto pt-4 md:border-none border-t border-white/5 hidden md:block" />

                    <button
                        onClick={() => setActiveTab('danger')}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium text-sm border border-transparent ${activeTab === 'danger' ? 'bg-red-500/10 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.1)] border-red-500/20' : 'text-zinc-500 hover:text-red-400 hover:bg-red-500/5'}`}
                    >
                        <Trash2 className="w-4 h-4" />
                        Zona de Peligro
                    </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-6 md:p-10 bg-gradient-to-br from-zinc-950 to-[#0A0A0B] overflow-y-auto relative">
                    <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-white/5 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors hidden md:block z-50">
                        <X className="w-5 h-5" />
                    </button>

                    <AnimatePresence mode="wait">
                        {activeTab === 'general' && (
                            <motion.div key="general" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl">
                                <div>
                                    <h3 className="text-2xl font-black text-white mb-2">Ajustes Generales</h3>
                                    <p className="text-sm text-zinc-400">Personaliza la experiencia y privacidad de PRAGMA.</p>
                                </div>

                                <div className="space-y-4">
                                    {/* Privacy Mode */}
                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 flex-shrink-0">
                                                {privacyMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-bold text-white">Modo Privacidad</h4>
                                                    <kbd className="text-[9px] bg-zinc-800 border border-white/10 text-zinc-400 px-1.5 py-0.5 rounded font-mono">Alt+P</kbd>
                                                </div>
                                                <p className="text-xs text-zinc-400 mt-0.5">Oculta montos y saldos en pantalla.</p>
                                            </div>
                                            <button onClick={togglePrivacyMode} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 flex-shrink-0 ${privacyMode ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${privacyMode ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Preferred FX Rate */}
                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 flex-shrink-0">
                                                <DollarSign className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-white">Tipo de Cambio</h4>
                                                <p className="text-xs text-zinc-400 mt-0.5">Referencia por defecto para conversiones ARS/USD.</p>
                                            </div>
                                            <select
                                                value={preferredFx}
                                                onChange={(e) => handleSetPreferredFx(e.target.value)}
                                                className="bg-zinc-900 border border-white/10 text-white text-sm rounded-lg p-2 outline-none hover:border-white/20 flex-shrink-0"
                                            >
                                                {FX_OPTIONS.map(o => (
                                                    <option key={o.value} value={o.value}>{o.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Telemetry */}
                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 flex-shrink-0">
                                                <Shield className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-white">Telemetría Anónima</h4>
                                                <p className="text-xs text-zinc-400 mt-0.5">Ayúdanos a identificar errores anónimamente.</p>
                                            </div>
                                            <button onClick={handleToggleTelemetry} disabled={loading} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 flex-shrink-0 ${telemetry ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${telemetry ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Refresh Interval */}
                                    <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-zinc-300 flex-shrink-0">
                                                <Activity className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-white">Frecuencia de Actualización</h4>
                                                <p className="text-xs text-zinc-400 mt-0.5">Velocidad del motor en vivo.</p>
                                            </div>
                                            <div className="flex-shrink-0 text-right">
                                                <select value={refreshInterval} onChange={(e) => setRefreshInterval(Number(e.target.value))} disabled={!profile?.is_pro} className={`bg-zinc-900 border border-white/10 text-white text-sm rounded-lg block p-2 outline-none ${!profile?.is_pro ? 'opacity-50' : 'hover:border-white/20'}`}>
                                                    <option value="3">3 seg</option>
                                                    <option value="5">5 seg</option>
                                                    <option value="15">15 seg</option>
                                                    <option value="60">60 seg</option>
                                                </select>
                                                {!profile?.is_pro && <span className="block text-[9px] text-blue-400 text-right mt-1 font-bold">SOLO PRO</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'subscription' && (
                            <motion.div key="subscription" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl h-full">
                                <div>
                                    <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">Suscripción PRO</h3>
                                    <p className="text-sm text-blue-200/60">Eleva tus inversiones al nivel institucional.</p>
                                </div>

                                {!profile?.is_pro ? (
                                    <div className="bg-gradient-to-br from-[#0c1020] to-[#05060b] border border-blue-500/20 rounded-3xl p-8 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-[50px] pointer-events-none" />
                                        <Sparkles className="w-8 h-8 text-blue-400 mb-6" />
                                        <h4 className="text-xl font-bold text-white mb-2">Pásate a PRAGMA.investments PRO</h4>
                                        <ul className="space-y-3 text-sm text-blue-100/70 mb-8 list-none">
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Alertas en tiempo real</li>
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Cotizaciones directas sin lag</li>
                                            <li className="flex gap-2 items-center"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Simulaciones ilimitadas</li>
                                        </ul>
                                        <button onClick={handleUpgradePro} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-[0_0_20px_rgba(37,99,235,0.3)] text-sm tracking-widest uppercase">
                                            {loading ? 'Preparando...' : 'Hacer Upgrade'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-3xl p-8 space-y-6">
                                        <div className="flex items-center gap-3">
                                            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                                            <h4 className="text-lg font-bold text-emerald-300">Suscripción Activa</h4>
                                        </div>
                                        <p className="text-sm text-emerald-400/60">Disfrutando de los beneficios Institucionales.</p>

                                        {profile?.pro_expires_at && (
                                            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 text-sm">
                                                <span className="text-zinc-400">Próximo cobro: </span>
                                                <span className="text-white font-semibold">
                                                    {new Date(profile.pro_expires_at).toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })}
                                                </span>
                                            </div>
                                        )}

                                        {profile?.mp_subscription_id && !showCancelConfirm && (
                                            <button onClick={() => setShowCancelConfirm(true)} disabled={cancelling} className="text-xs bg-red-500/10 text-red-500 hover:bg-red-500/20 font-bold py-2 px-4 rounded-lg flex items-center gap-2">
                                                <XCircle className="w-3 h-3" />
                                                Cancelar Renovación
                                            </button>
                                        )}

                                        {showCancelConfirm && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
                                                className="bg-red-500/5 border border-red-500/20 rounded-xl p-4 space-y-3"
                                            >
                                                <p className="text-sm text-red-300">¿Confirmar cancelación? Perderás el acceso PRO al vencer el período actual.</p>
                                                <div className="flex gap-2">
                                                    <button onClick={handleCancelSubscription} disabled={cancelling} className="flex-1 bg-red-600 hover:bg-red-500 text-white text-xs font-bold py-2 rounded-lg transition-colors">
                                                        {cancelling ? 'Cancelando...' : 'Sí, cancelar'}
                                                    </button>
                                                    <button onClick={() => setShowCancelConfirm(false)} className="flex-1 bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-bold py-2 rounded-lg transition-colors">
                                                        Mantener PRO
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTab === 'data' && (
                            <motion.div key="data" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-8 max-w-xl">
                                <div>
                                    <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-400 mb-2">Gestión de Datos</h3>
                                    <p className="text-sm text-sky-200/60">Exporta e importa tu historial transaccional como CSV o JSON.</p>
                                </div>

                                <div className="bg-sky-950/20 border border-sky-900/40 rounded-3xl p-6">
                                    <h4 className="text-lg font-bold text-white mb-4">Exportar Resumen</h4>
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <button onClick={handleExportCSV} className="flex-1 bg-white/5 hover:bg-sky-500/10 border border-white/10 hover:border-sky-500/30 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2">
                                            <Download className="w-4 h-4 text-sky-400" />
                                            .CSV Excel
                                        </button>
                                        <button onClick={handleExportJSON} className="flex-1 bg-white/5 hover:bg-sky-500/10 border border-white/10 hover:border-sky-500/30 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2">
                                            <Download className="w-4 h-4 text-emerald-400" />
                                            .JSON (Estructuras)
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-6 space-y-4">
                                    <div>
                                        <h4 className="text-lg font-bold text-white mb-1">Importar Registros</h4>
                                        <p className="text-xs text-zinc-400">Sube un archivo para sincronizar. Los portafolios se crean automáticamente.</p>
                                    </div>

                                    {/* Broker selector */}
                                    <div className="flex items-center gap-3">
                                        <Building2 className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                                        <select
                                            value={importBroker}
                                            onChange={(e) => setImportBroker(e.target.value)}
                                            className="flex-1 bg-zinc-900 border border-white/10 text-sm text-white rounded-lg p-2 outline-none hover:border-white/20"
                                        >
                                            {BROKER_OPTIONS.map(o => (
                                                <option key={o.value} value={o.value}>{o.label}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <label
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer transition-colors group relative overflow-hidden ${isDragging ? 'border-sky-400 bg-sky-500/10' : 'border-white/10 hover:bg-white/5'}`}
                                    >
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <RefreshCw className={`w-8 h-8 mb-3 transition-colors ${isDragging ? 'text-sky-400 scale-110' : 'text-zinc-500 group-hover:text-sky-400'}`} />
                                            <p className={`text-sm transition-colors ${isDragging ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                                                <span className="font-semibold text-white">Click para subir</span> o arrastra aquí
                                            </p>
                                        </div>
                                        <input type="file" className="hidden" accept=".json,.csv" onChange={handleFileChange} />
                                        {importFile && (
                                            <div className="absolute inset-0 bg-sky-500/10 backdrop-blur-md flex flex-col items-center justify-center border border-sky-500/50 rounded-xl">
                                                <CheckCircle2 className="w-6 h-6 text-sky-400 mb-1" />
                                                <span className="text-xs font-bold text-white">{importFile.name}</span>
                                                {importRecordPreview !== null && (
                                                    <span className="text-xs text-sky-300 mt-0.5">{importRecordPreview} registros detectados</span>
                                                )}
                                            </div>
                                        )}
                                    </label>

                                    {importFile && (
                                        <div className="flex gap-2">
                                            <button
                                                onClick={handleAnalyzeImport}
                                                disabled={analyzing || importing}
                                                className="flex-1 bg-sky-600 hover:bg-sky-500 text-white font-bold py-3 rounded-xl text-sm transition-all focus:ring-2 disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {(analyzing || importing) ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                                                {analyzing ? 'Analizando...' : importing ? 'Sincronizando...' : 'Analizar y Sincronizar'}
                                            </button>
                                            <button
                                                onClick={handleClearFile}
                                                disabled={analyzing || importing}
                                                className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                                                title="Quitar archivo"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {activeTab === 'danger' && (
                            <motion.div key="danger" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6 max-w-xl">
                                <div>
                                    <h3 className="text-2xl font-black text-red-500 mb-2">Zona de Peligro</h3>
                                    <p className="text-sm text-red-400/70">Desmantelamiento total y permanente de la cuenta.</p>
                                </div>

                                {/* Export before delete banner */}
                                <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
                                    <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0" />
                                    <p className="flex-1 text-sm text-amber-200/80">Descargá tus datos antes de eliminar la cuenta.</p>
                                    <button onClick={handleExportCSV} className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-bold py-2 px-3 rounded-lg transition-colors flex-shrink-0">
                                        Descargar CSV
                                    </button>
                                </div>

                                <div className="bg-red-950/20 border border-red-900/40 rounded-3xl p-8">
                                    <Trash2 className="w-8 h-8 text-red-500 mb-6" />
                                    <h4 className="text-lg font-bold text-white mb-2">Eliminar Definitivamente</h4>
                                    <p className="text-sm text-red-200/60 mb-8 leading-relaxed">
                                        Perderás todos los portafolios, historial de transacciones y estados calculados. Esta acción borra drásticamente la base de datos para tu UUID y es absolutamente irreversible.
                                    </p>

                                    <button onClick={() => setTermsAccepted(!termsAccepted)} className="flex items-start gap-4 p-2 -mx-2 mb-6 rounded-lg hover:bg-red-500/5 transition-colors text-left w-full group">
                                        <div className={`mt-0.5 w-6 h-6 flex-shrink-0 rounded-lg flex items-center justify-center border-2 transition-colors ${termsAccepted ? 'bg-red-600 border-red-600' : 'border-red-900/50 group-hover:border-red-500/50'}`}>
                                            {termsAccepted && <CheckSquare className="w-4 h-4 text-white" />}
                                        </div>
                                        <span className="text-xs text-red-400/80 group-hover:text-red-300 transition-colors">Entiendo que no puedo revertir mi historial.</span>
                                    </button>

                                    {termsAccepted && (
                                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
                                            <p className="text-xs text-zinc-400 mb-2">
                                                Escribí <span className="font-mono text-red-400 font-bold">ELIMINAR</span> para confirmar:
                                            </p>
                                            <input
                                                type="text"
                                                value={deleteConfirmText}
                                                onChange={(e) => setDeleteConfirmText(e.target.value)}
                                                placeholder="ELIMINAR"
                                                className="w-full bg-zinc-900 border border-red-500/20 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-red-500/50 placeholder:text-zinc-600 font-mono tracking-wider"
                                            />
                                        </motion.div>
                                    )}

                                    <button
                                        onClick={handleDeleteAccount}
                                        disabled={!termsAccepted || deleteConfirmText !== 'ELIMINAR' || deleting}
                                        className={`w-full font-black text-xs uppercase tracking-widest py-4 rounded-xl transition-all ${termsAccepted && deleteConfirmText === 'ELIMINAR' ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'bg-red-900/20 text-red-900/50 cursor-not-allowed'}`}
                                    >
                                        {deleting ? 'Eliminando...' : 'Eliminar Cuenta'}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Duplicates Resolution Overlay */}
            <AnimatePresence>
                {isConflictOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pl-[var(--sidebar-width)]">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="relative w-full max-w-md bg-zinc-950 border border-yellow-500/30 rounded-3xl p-8 shadow-2xl flex flex-col gap-4 text-center"
                        >
                            <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-2 border border-yellow-500/50">
                                <Activity className="w-8 h-8 text-yellow-500" />
                            </div>

                            <h3 className="text-2xl font-black text-white">¡Conflictos Detectados!</h3>
                            <p className="text-sm text-zinc-400 leading-relaxed">
                                El archivo tiene <strong className="text-white">{conflictStats.duplicateCount} registros</strong> que ya existen en tu cuenta, y <strong className="text-emerald-400">{conflictStats.validCount} operaciones nuevas</strong>.
                            </p>

                            <div className="bg-yellow-500/10 rounded-xl p-4 text-xs text-yellow-500/80 mb-4 text-left font-mono">
                                Posiblemente exportaste un CSV antiguo y has vuelto a subirlo.
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-2">
                                <button
                                    onClick={() => executeImport('skip')}
                                    className="bg-white/5 hover:bg-white/10 border border-white/10 text-white py-3 rounded-xl font-bold text-xs"
                                >
                                    Saltar Duplicados
                                </button>
                                <button
                                    onClick={() => executeImport('force')}
                                    className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-500 py-3 rounded-xl font-bold text-xs"
                                >
                                    Forzar y Duplicar
                                </button>
                            </div>

                            <button onClick={() => setIsConflictOpen(false)} className="text-xs text-zinc-500 hover:text-white underline mt-2">Cancelar Subida</button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}
