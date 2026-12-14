'use client'

import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import {
    Activity,
    AlertTriangle,
    Archive,
    Briefcase,
    Check,
    CheckCircle2,
    Clock,
    CreditCard,
    Crown,
    Download,
    Eye,
    EyeOff,
    FileSpreadsheet,
    FileText,
    Loader2,
    RefreshCw,
    Scale,
    Shield,
    SlidersHorizontal,
    Trash2,
    TrendingUp,
    Upload,
    User,
    X,
    XCircle,
} from 'lucide-react'
import { sileo as toast } from 'sileo'
import {
    cancelSubscription,
    deleteAccount,
    toggleBackup,
    toggleTelemetry,
    updateProfileDisplayName,
    updateRiskProfile,
} from '@/app/actions'
import { checkImportDuplicates, syncImportedTransactions } from '@/app/import-actions'
import { AssetLogo } from '@/components/ui/asset-logo'
import { EffectsSetting } from '@/components/dashboard/effects-setting'
import { CheckoutLegalNote } from '@/components/legal/checkout-legal-note'
import { LogoutButton } from '@/components/logout-button'
import { useSettings } from '@/context/price-context'
import { downloadCSV, downloadJSON, fetchExportData } from '@/lib/data-management'
import { fmtDashboardMoney, normalizeSearch, tokenizeQuery, toLogoKind } from '@/lib/dashboard-presenter'

export type SettingsSectionId = 'general' | 'billing' | 'data' | 'activity' | 'account'

export interface SettingsPaymentItem {
    id: string
    status: string
    amount: number
    currency: string
    method: string
    createdAt: string
}

export interface SettingsPortfolioItem {
    id: string
    name: string
    currency: string
    createdAt: string
    txCount: number
}

export interface SettingsTxItem {
    id: string
    symbol: string
    assetType: string
    type: string
    quantity: number
    pricePerUnit: number | null
    currency: string
    executedAt: string
    createdAt: string
    thesisStrategy: string | null
}

export interface SettingsNotificationItem {
    id: string
    title: string
    message: string
    type: string
    createdAt: string
}

export interface SettingsWorkspaceProps {
    profile: {
        fullName: string
        email: string
        isPro: boolean
        proExpiresAt: string | null
        hasActiveSubscription: boolean
        preferredFx: string
        riskProfile: 'conservador' | 'moderado' | 'agresivo'
        telemetryEnabled: boolean
        backupEnabled: boolean
        lastSeenAt: string | null
    }
    payments: SettingsPaymentItem[]
    portfolios: SettingsPortfolioItem[]
    recentTransactions: SettingsTxItem[]
    notifications: SettingsNotificationItem[]
    counts: {
        portfolios: number
        transactions: number
        theses: number
        alerts: number
        expenses: number
    }
}

interface ExportHistoryEntry {
    date: string
    format: string
    count: number
}

const EXPORT_HISTORY_KEY = 'pragma_export_history'
const EXPORT_HISTORY_EVENT = 'pragma-export-history-change'

function subscribeExportHistory(cb: () => void) {
    if (typeof window === 'undefined') return () => {}
    window.addEventListener('storage', cb)
    window.addEventListener(EXPORT_HISTORY_EVENT, cb)
    return () => {
        window.removeEventListener('storage', cb)
        window.removeEventListener(EXPORT_HISTORY_EVENT, cb)
    }
}

function getExportHistorySnapshot(): string {
    if (typeof window === 'undefined') return '[]'
    try {
        return localStorage.getItem(EXPORT_HISTORY_KEY) || '[]'
    } catch {
        return '[]'
    }
}

function appendExportHistory(format: string, count: number) {
    try {
        const existing = JSON.parse(localStorage.getItem(EXPORT_HISTORY_KEY) || '[]') as ExportHistoryEntry[]
        const next: ExportHistoryEntry[] = [{ date: new Date().toISOString(), format, count }, ...existing].slice(0, 10)
        localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(next))
        window.dispatchEvent(new Event(EXPORT_HISTORY_EVENT))
    } catch {
        // Storage unavailable
    }
}

const SECTIONS: Array<{ id: SettingsSectionId; label: string; desc: string; icon: React.ElementType }> = [
    { id: 'general', label: 'General y Preferencias', desc: 'Identidad, moneda y visualización', icon: SlidersHorizontal },
    { id: 'billing', label: 'Suscripción y Pagos', desc: 'Plan, renovación y comprobantes', icon: CreditCard },
    { id: 'data', label: 'Exportar e Importar', desc: 'CSV, JSON, Excel y backup', icon: Download },
    { id: 'activity', label: 'Registro de Actividad', desc: 'Bitácora de operaciones y eventos', icon: Activity },
    { id: 'account', label: 'Seguridad y Cuenta', desc: 'Sesión, privacidad y baja', icon: Shield },
]

const FX_OPTIONS = [
    { value: 'mep', label: 'Dólar MEP' },
    { value: 'ccl', label: 'Dólar CCL' },
    { value: 'blue', label: 'Dólar Blue' },
    { value: 'oficial', label: 'Dólar Oficial' },
    { value: 'cripto', label: 'Dólar Cripto' },
]

const RISK_OPTIONS = [
    {
        value: 'conservador' as const,
        label: 'Conservador',
        desc: 'Prioridad en preservación y baja volatilidad',
        icon: Shield,
    },
    {
        value: 'moderado' as const,
        label: 'Moderado',
        desc: 'Balance entre crecimiento y control de riesgo',
        icon: Scale,
    },
    {
        value: 'agresivo' as const,
        label: 'Agresivo',
        desc: 'Mayor exposición buscando retorno compuesto',
        icon: TrendingUp,
    },
]

const BROKER_OPTIONS = [
    { value: 'pragma', label: 'PRAGMA Export (CSV / JSON)' },
    { value: 'iol', label: 'IOL InvertirOnline' },
    { value: 'balanz', label: 'Balanz Capital' },
    { value: 'ppi', label: 'Portfolio Personal (PPI)' },
]

const PAYMENT_STATUS_BADGE: Record<string, { label: string; cls: string }> = {
    PAID: { label: 'Pagado', cls: 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]' },
    PENDING: { label: 'Pendiente', cls: 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]' },
    FAILED: { label: 'Fallido', cls: 'bg-[var(--pv2-negative-soft)] text-[var(--pv2-negative)]' },
    REFUNDED: { label: 'Reintegrado', cls: 'bg-white/[0.08] text-[var(--pv2-ink)]' },
}

const TX_TYPE_LABELS: Record<string, string> = {
    BUY: 'Compra',
    SELL: 'Venta',
    DIVIDEND: 'Dividendo',
    DEPOSIT: 'Depósito',
    WITHDRAWAL: 'Retiro',
    ADJUSTMENT: 'Ajuste',
    TRANSFER_OUT: 'Egreso',
    TRANSFER_IN: 'Ingreso',
}

function formatDateTimeEs(iso: string): string {
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function parseCSVRecords(text: string): Record<string, string>[] {
    const lines = text.trim().split('\n')
    if (lines.length < 2) throw new Error('Archivo CSV vacío o sin cabeceras')

    const parseLine = (line: string) => {
        const result: string[] = []
        let start = 0
        let inQuotes = false
        for (let i = 0; i < line.length; i++) {
            if (line[i] === '"') inQuotes = !inQuotes
            else if (line[i] === ',' && !inQuotes) {
                let val = line.substring(start, i).trim()
                if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1)
                result.push(val)
                start = i + 1
            }
        }
        let val = line.substring(start).trim()
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1)
        result.push(val)
        return result
    }

    const headers = parseLine(lines[0])
    return lines.slice(1).map((line) => {
        const values = parseLine(line)
        const row: Record<string, string> = {}
        headers.forEach((h, idx) => {
            row[h] = values[idx] ?? ''
        })
        return row
    })
}

export function SettingsWorkspace({
    profile,
    payments,
    portfolios,
    recentTransactions,
    notifications,
    counts,
}: SettingsWorkspaceProps) {
    const {
        displayCurrency,
        setDisplayCurrency,
        preferredFx,
        setPreferredFx,
        privacyMode,
        togglePrivacyMode,
        refreshInterval,
        setRefreshInterval,
    } = useSettings()

    const [activeSection, setActiveSection] = useState<SettingsSectionId>('general')

    // General preferences state
    const [fullName, setFullName] = useState(profile.fullName)
    const [savedName, setSavedName] = useState(profile.fullName)
    const [savingName, setSavingName] = useState(false)
    const [riskProfile, setRiskProfile] = useState(profile.riskProfile)
    const [telemetry, setTelemetry] = useState(profile.telemetryEnabled)
    const [savingTelemetry, setSavingTelemetry] = useState(false)
    const [backupEnabled, setBackupEnabled] = useState(profile.backupEnabled)

    // Billing & cancellation state
    const [hasAutoRenew, setHasAutoRenew] = useState(profile.hasActiveSubscription)
    const [showCancelConfirm, setShowCancelConfirm] = useState(false)
    const [cancelling, setCancelling] = useState(false)
    const [upgrading, setUpgrading] = useState(false)

    // Data export & import state
    const exportHistoryRaw = useSyncExternalStore(
        subscribeExportHistory,
        getExportHistorySnapshot,
        () => '[]',
    )
    const exportHistory = useMemo(() => {
        try {
            const parsed = JSON.parse(exportHistoryRaw)
            return Array.isArray(parsed) ? (parsed as ExportHistoryEntry[]) : []
        } catch {
            return []
        }
    }, [exportHistoryRaw])

    const [exportingXlsx, setExportingXlsx] = useState(false)
    const [importBroker, setImportBroker] = useState('pragma')
    const [importFile, setImportFile] = useState<File | null>(null)
    const [importRecordCount, setImportRecordCount] = useState<number | null>(null)
    const [parsedImportRows, setParsedImportRows] = useState<unknown[] | null>(null)
    const [isDragging, setIsDragging] = useState(false)
    const [analyzingImport, setAnalyzingImport] = useState(false)
    const [importingRows, setImportingRows] = useState(false)
    const [conflictStats, setConflictStats] = useState<{ validCount: number; duplicateCount: number } | null>(null)

    // Activity ledger filters
    const [activityFilter, setActivityFilter] = useState<'ALL' | 'TX' | 'PAY' | 'NOTIF' | 'EXPORT'>('ALL')
    const [activityQuery, setActivityQuery] = useState('')

    // Account deletion confirmation state
    const [deleteTermsAccepted, setDeleteTermsAccepted] = useState(false)
    const [deleteConfirmText, setDeleteConfirmText] = useState('')
    const [deletingAccount, setDeletingAccount] = useState(false)

    const handleSaveName = async (e: React.FormEvent) => {
        e.preventDefault()
        const trimmed = fullName.trim()
        if (!trimmed || trimmed === savedName) return
        setSavingName(true)
        try {
            const res = await updateProfileDisplayName(trimmed)
            setSavedName(res.fullName)
            setFullName(res.fullName)
            toast.success({ title: 'Nombre actualizado' })
        } catch (err) {
            toast.error({
                title: 'No pudimos guardar tu nombre',
                description: err instanceof Error ? err.message : undefined,
            })
        } finally {
            setSavingName(false)
        }
    }

    const handleRiskChange = async (val: 'conservador' | 'moderado' | 'agresivo') => {
        const prev = riskProfile
        setRiskProfile(val)
        try {
            await updateRiskProfile(val)
            toast.success({ title: `Perfil de riesgo: ${RISK_OPTIONS.find((r) => r.value === val)?.label}` })
        } catch {
            setRiskProfile(prev)
            toast.error({ title: 'No pudimos actualizar tu perfil de riesgo' })
        }
    }

    const handleTelemetryToggle = async () => {
        const next = !telemetry
        setTelemetry(next)
        setSavingTelemetry(true)
        try {
            await toggleTelemetry(next)
            toast.success({ title: next ? 'Telemetría anónima activada' : 'Telemetría anónima desactivada' })
        } catch {
            setTelemetry(!next)
            toast.error({ title: 'No pudimos guardar esa preferencia' })
        } finally {
            setSavingTelemetry(false)
        }
    }

    const handleBackupToggle = async () => {
        const next = !backupEnabled
        setBackupEnabled(next)
        try {
            await toggleBackup(next)
            toast.success({ title: next ? 'Backup mensual activado' : 'Backup mensual desactivado' })
        } catch {
            setBackupEnabled(!next)
            toast.error({ title: 'Error al actualizar backup mensual' })
        }
    }

    const handleCancelSubscription = async () => {
        setCancelling(true)
        try {
            await toast.promise(cancelSubscription(), {
                loading: { title: 'Cancelando renovación automática…' },
                success: { title: 'Renovación automática cancelada' },
                error: (err) => ({
                    title: 'No pudimos cancelar la suscripción',
                    description: err instanceof Error ? err.message : undefined,
                }),
            })
            setHasAutoRenew(false)
            setShowCancelConfirm(false)
        } catch {
            // Toast already handled error
        } finally {
            setCancelling(false)
        }
    }

    const handleUpgradePro = async () => {
        setUpgrading(true)
        try {
            const res = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ plan: 'monthly' }),
            })
            if (!res.ok) throw new Error('Error iniciando checkout')
            const payload = (await res.json()) as { init_point?: string }
            if (!payload.init_point) throw new Error('No se recibió el enlace de pago')
            window.location.href = payload.init_point
        } catch (err) {
            toast.error({
                title: 'No se pudo iniciar Mercado Pago',
                description: err instanceof Error ? err.message : undefined,
            })
            setUpgrading(false)
        }
    }

    const handleExportCSV = useCallback(async () => {
        try {
            await toast.promise(
                (async () => {
                    const data = await fetchExportData()
                    downloadCSV(data, `pragma_export_${new Date().toISOString().split('T')[0]}.csv`)
                    appendExportHistory('CSV', data.length)
                })(),
                {
                    loading: { title: 'Generando CSV…' },
                    success: { title: 'Archivo CSV descargado' },
                    error: { title: 'No hay operaciones para exportar o falló la descarga' },
                },
            )
        } catch {
            // Toast handled
        }
    }, [])

    const handleExportJSON = useCallback(async () => {
        try {
            await toast.promise(
                (async () => {
                    const data = await fetchExportData()
                    downloadJSON(data, `pragma_export_${new Date().toISOString().split('T')[0]}.json`)
                    appendExportHistory('JSON', data.length)
                })(),
                {
                    loading: { title: 'Generando respaldo JSON…' },
                    success: { title: 'Respaldo JSON descargado' },
                    error: { title: 'Error al exportar JSON' },
                },
            )
        } catch {
            // Toast handled
        }
    }, [])

    const handleExportDiagnosticXlsx = async () => {
        setExportingXlsx(true)
        try {
            const res = await fetch('/api/export-diagnostic')
            if (!res.ok) {
                const msg = await res.text().catch(() => 'No pudimos exportar la planilla')
                throw new Error(msg)
            }
            const blob = await res.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `PRAGMA_Diagnostico_${new Date().toISOString().split('T')[0]}.xlsx`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
            appendExportHistory('XLSX', counts.expenses)
            toast.success({ title: 'Planilla Diagnóstico descargada' })
        } catch (err) {
            toast.error({
                title: 'No se pudo exportar Excel',
                description: err instanceof Error ? err.message : undefined,
            })
        } finally {
            setExportingXlsx(false)
        }
    }

    const inspectSelectedFile = async (file: File) => {
        setImportFile(file)
        setParsedImportRows(null)
        setConflictStats(null)
        try {
            const text = await file.text()
            if (file.name.toLowerCase().endsWith('.csv')) {
                const lines = text.trim().split('\n').filter((l) => l.trim())
                setImportRecordCount(Math.max(0, lines.length - 1))
            } else if (file.name.toLowerCase().endsWith('.json')) {
                const parsed = JSON.parse(text) as unknown
                setImportRecordCount(Array.isArray(parsed) ? parsed.length : null)
            }
        } catch {
            setImportRecordCount(null)
        }
    }

    const executeImport = async (rows: unknown[], resolution: 'skip' | 'force') => {
        setImportingRows(true)
        setConflictStats(null)
        try {
            const res = await toast.promise(syncImportedTransactions(rows, resolution), {
                loading: { title: 'Sincronizando operaciones…' },
                success: { title: 'Importación completada' },
                error: { title: 'Falló la importación de registros' },
            })
            toast.success({ title: `${res.inserted} operaciones sincronizadas` })
            setImportFile(null)
            setParsedImportRows(null)
            setImportRecordCount(null)
        } catch {
            // Handled by toast
        } finally {
            setImportingRows(false)
        }
    }

    const handleAnalyzeImport = async () => {
        if (!importFile) return
        setAnalyzingImport(true)
        try {
            const text = await importFile.text()
            const lower = importFile.name.toLowerCase()
            const rows: unknown[] = lower.endsWith('.json')
                ? (JSON.parse(text) as unknown[])
                : lower.endsWith('.csv')
                  ? parseCSVRecords(text)
                  : []

            if (!Array.isArray(rows) || rows.length === 0) {
                throw new Error('El archivo no contiene operaciones válidas (.csv o .json)')
            }

            setParsedImportRows(rows)
            const stats = await checkImportDuplicates(rows)
            if (stats.duplicateCount > 0) {
                setConflictStats(stats)
            } else {
                await executeImport(rows, 'force')
            }
        } catch (err) {
            toast.error({
                title: 'No se pudo procesar el archivo',
                description: err instanceof Error ? err.message : undefined,
            })
        } finally {
            setAnalyzingImport(false)
        }
    }

    const handleDeleteAccount = async () => {
        if (!deleteTermsAccepted || deleteConfirmText !== 'ELIMINAR') return
        setDeletingAccount(true)
        try {
            await toast.promise(deleteAccount(), {
                loading: { title: 'Eliminando cuenta y cerrando sesión…' },
                success: { title: 'Cuenta eliminada. Redirigiendo…' },
                error: (err) => ({
                    title: 'No se pudo eliminar la cuenta',
                    description: err instanceof Error ? err.message : 'No se borró ningún dato; intentá de nuevo.',
                }),
            })
            window.location.href = '/'
        } catch {
            setDeletingAccount(false)
        }
    }

    // Unified activity stream combining transactions, payments, notifications & exports
    const unifiedActivity = useMemo(() => {
        const items: Array<{
            id: string
            kind: 'TX' | 'PAY' | 'NOTIF' | 'EXPORT'
            timestamp: string
            title: string
            detail: string
            badge: string
            badgeClass: string
            href?: string
            symbol?: string
            assetType?: string
            ledgerCode: string
        }> = []

        for (const tx of recentTransactions) {
            const kindLabel = TX_TYPE_LABELS[tx.type] ?? tx.type
            const qtyFormatted = tx.quantity.toLocaleString('es-AR', { maximumFractionDigits: 4 })
            const priceLabel =
                tx.pricePerUnit !== null
                    ? ` · ${fmtDashboardMoney(tx.pricePerUnit, tx.currency === 'ARS' ? 'ARS' : 'USD')}`
                    : ''
            items.push({
                id: `tx-${tx.id}`,
                kind: 'TX',
                timestamp: tx.executedAt,
                title: `${kindLabel} · ${tx.symbol}`,
                detail: `${qtyFormatted} u.${priceLabel}${tx.thesisStrategy ? ` · Tesis: ${tx.thesisStrategy}` : ''}`,
                badge: 'Operación',
                badgeClass:
                    tx.type === 'SELL' || tx.type === 'WITHDRAWAL'
                        ? 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                        : 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]',
                href: `/dashboard/positions?symbol=${encodeURIComponent(tx.symbol)}`,
                symbol: tx.symbol,
                assetType: tx.assetType,
                ledgerCode: tx.type.slice(0, 3),
            })
        }

        for (const pay of payments) {
            const st = PAYMENT_STATUS_BADGE[pay.status] ?? PAYMENT_STATUS_BADGE.PENDING
            items.push({
                id: `pay-${pay.id}`,
                kind: 'PAY',
                timestamp: pay.createdAt,
                title: `Pago ${pay.method} · ${pay.currency} ${pay.amount.toLocaleString('es-AR', { maximumFractionDigits: 0 })}`,
                detail: `Estado: ${st.label}`,
                badge: st.label,
                badgeClass: st.cls,
                ledgerCode: 'PAG',
            })
        }

        for (const n of notifications) {
            items.push({
                id: `notif-${n.id}`,
                kind: 'NOTIF',
                timestamp: n.createdAt,
                title: n.title,
                detail: n.message,
                badge: n.type === 'ALERT' ? 'Alerta' : 'Sistema',
                badgeClass: 'bg-white/[0.08] text-[var(--pv2-ink)]',
                ledgerCode: n.type === 'ALERT' ? 'ALR' : 'SYS',
            })
        }

        exportHistory.forEach((exp, idx) => {
            items.push({
                id: `exp-${idx}-${exp.date}`,
                kind: 'EXPORT',
                timestamp: exp.date,
                title: `Exportación .${exp.format}`,
                detail: `${exp.count.toLocaleString('es-AR')} registros descargados`,
                badge: 'Export',
                badgeClass: 'bg-white/[0.08] text-[var(--pv2-champagne)]',
                ledgerCode: (exp.format || 'EXP').toUpperCase().slice(0, 4),
            })
        })

        items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

        const tokens = tokenizeQuery(activityQuery)
        return items.filter((item) => {
            if (activityFilter !== 'ALL' && item.kind !== activityFilter) return false
            if (tokens.length === 0) return true
            const hay = normalizeSearch(`${item.title} ${item.detail} ${item.badge}`)
            return tokens.every((t) => hay.includes(t))
        })
    }, [recentTransactions, payments, notifications, exportHistory, activityFilter, activityQuery])

    return (
        <div className="space-y-6" suppressHydrationWarning>
            {/* Header editorial de Configuración */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="pv2-editorial text-2xl sm:text-3xl text-[var(--pv2-ink-strong)]">
                        Configuración de tu cuenta
                    </h1>
                    <p className="text-sm text-[var(--pv2-muted)] mt-1">
                        Preferencias, suscripción PRO, exportación de datos y registro auditado de tu actividad.
                    </p>
                </div>

                <div className="pv2-dash-panel px-4 py-2.5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/[0.07] border border-white/15 flex items-center justify-center text-xs font-semibold text-[var(--pv2-ink-strong)] uppercase shrink-0">
                        {(savedName || profile.email || 'U')[0]}
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--pv2-ink-strong)] truncate max-w-[200px]">
                            {profile.email || savedName}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] pv2-mono">
                            <span className={profile.isPro ? 'text-[var(--pv2-positive)] font-semibold' : 'text-[var(--pv2-muted)]'}>
                                {profile.isPro ? 'PRAGMA PRO' : 'Plan Base'}
                            </span>
                            <span className="text-[var(--pv2-faint)]">·</span>
                            <span className="text-[var(--pv2-muted)]">
                                {counts.transactions.toLocaleString('es-AR')} ops
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile horizontal section tabs */}
            <nav
                aria-label="Secciones de configuración"
                className="lg:hidden pv2-no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1"
            >
                {SECTIONS.map((sec) => {
                    const Icon = sec.icon
                    const active = activeSection === sec.id
                    return (
                        <button
                            key={sec.id}
                            type="button"
                            onClick={() => setActiveSection(sec.id)}
                            aria-current={active ? 'page' : undefined}
                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                                active
                                    ? 'bg-[#f8faf8] text-[#080a09] border-[#f8faf8] font-semibold'
                                    : 'bg-[#101312] text-[var(--pv2-muted)] border-[var(--pv2-line)] hover:text-[var(--pv2-ink-strong)]'
                            }`}
                        >
                            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{sec.label}</span>
                        </button>
                    )
                })}
            </nav>

            {/* 2-Column Editorial Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Desktop Sticky Navigation Rail */}
                <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 pv2-dash-panel p-2.5 sticky top-20 space-y-1">
                    {SECTIONS.map((sec) => {
                        const Icon = sec.icon
                        const active = activeSection === sec.id
                        const isAccount = sec.id === 'account'
                        return (
                            <button
                                key={sec.id}
                                type="button"
                                onClick={() => setActiveSection(sec.id)}
                                aria-current={active ? 'page' : undefined}
                                className={`w-full flex items-start gap-3 px-3.5 py-3 rounded-xl text-left border transition-colors cursor-pointer ${
                                    active
                                        ? isAccount
                                            ? 'bg-[var(--pv2-negative-soft)] border-red-500/30 text-[var(--pv2-ink-strong)]'
                                            : 'bg-white/[0.075] border-white/[0.12] text-[var(--pv2-ink-strong)]'
                                        : 'border-transparent text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] hover:bg-white/[0.03]'
                                }`}
                            >
                                <Icon
                                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                                        active
                                            ? isAccount
                                                ? 'text-[var(--pv2-negative)]'
                                                : 'text-[var(--pv2-accent)]'
                                            : ''
                                    }`}
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <p className="text-[13px] font-semibold leading-tight">{sec.label}</p>
                                    <p className="text-[11px] text-[var(--pv2-faint)] mt-0.5 leading-snug">
                                        {sec.desc}
                                    </p>
                                </div>
                            </button>
                        )
                    })}
                </aside>

                {/* Active Panel Content */}
                <div className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
                    {/* ═══════════════════════════════════════════════
                        TAB 1: GENERAL Y PREFERENCIAS
                       ═══════════════════════════════════════════════ */}
                    {activeSection === 'general' && (
                        <div className="space-y-5">
                            {/* Identidad */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <div className="flex items-center gap-2.5">
                                    <User className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
                                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                        Perfil e identidad
                                    </h2>
                                </div>

                                <form onSubmit={handleSaveName} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                                    <div className="sm:col-span-5 space-y-1.5">
                                        <label htmlFor="settings-full-name" className="text-xs text-[var(--pv2-muted)] block">
                                            Nombre visible
                                        </label>
                                        <input
                                            id="settings-full-name"
                                            type="text"
                                            maxLength={80}
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            className="w-full min-h-[40px] rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] px-3.5 py-2 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                        />
                                    </div>
                                    <div className="sm:col-span-5 space-y-1.5">
                                        <label htmlFor="settings-email" className="text-xs text-[var(--pv2-muted)] block">
                                            Email de acceso
                                        </label>
                                        <input
                                            id="settings-email"
                                            type="email"
                                            readOnly
                                            value={profile.email}
                                            className="w-full min-h-[40px] rounded-xl bg-black/25 border border-[var(--pv2-line)] px-3.5 py-2 pv2-mono text-xs text-[var(--pv2-muted)] cursor-default"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={savingName || !fullName.trim() || fullName.trim() === savedName}
                                            className="w-full min-h-[40px] rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            {savingName ? 'Guardando…' : 'Guardar'}
                                        </button>
                                    </div>
                                </form>
                            </section>

                            {/* Moneda, dólar y privacidad */}
                            <section className="pv2-dash-panel divide-y divide-[var(--pv2-line)]">
                                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            Moneda base de visualización
                                        </h2>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Expresa patrimonio, variaciones y proyecciones en dólares o pesos.
                                        </p>
                                    </div>
                                    <div className="inline-flex rounded-xl bg-black/45 p-1 border border-[var(--pv2-line)] shrink-0 w-fit">
                                        {(['USD', 'ARS'] as const).map((c) => (
                                            <button
                                                key={c}
                                                type="button"
                                                onClick={() => {
                                                    setDisplayCurrency(c)
                                                    toast.success({ title: `Moneda base: ${c}` })
                                                }}
                                                className={`px-4 py-1.5 rounded-lg pv2-mono text-xs transition-colors cursor-pointer ${
                                                    displayCurrency === c
                                                        ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                        : 'text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                                }`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            Tipo de cambio de referencia
                                        </h2>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Cotización usada para valuar activos en ARS y convertir tu cartera.
                                        </p>
                                    </div>
                                    <select
                                        aria-label="Tipo de cambio de referencia"
                                        value={preferredFx}
                                        onChange={(e) => {
                                            setPreferredFx(e.target.value)
                                            const label = FX_OPTIONS.find((f) => f.value === e.target.value)?.label
                                            toast.success({ title: `Referencia: ${label ?? e.target.value}` })
                                        }}
                                        className="min-h-[40px] rounded-xl bg-[#090c0b] border border-[var(--pv2-line-strong)] px-3.5 py-2 text-xs font-medium text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)] shrink-0"
                                    >
                                        {FX_OPTIONS.map((fx) => (
                                            <option key={fx.value} value={fx.value}>
                                                {fx.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-[var(--pv2-line)] flex items-center justify-center text-[var(--pv2-ink)] shrink-0 mt-0.5">
                                            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                    Modo Privacidad
                                                </h2>
                                                <kbd className="pv2-mono text-[10px] px-1.5 py-0.5 rounded bg-black/50 border border-[var(--pv2-line)] text-[var(--pv2-muted)]">
                                                    Alt+P
                                                </kbd>
                                            </div>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                Oculta saldos y montos sensibles al compartir pantalla.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={privacyMode}
                                        aria-label="Modo Privacidad"
                                        onClick={togglePrivacyMode}
                                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                            privacyMode ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                                privacyMode ? 'translate-x-5' : 'translate-x-0.5'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </section>

                            {/* Perfil de riesgo */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <div>
                                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                        Perfil de riesgo del inversor
                                    </h2>
                                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                        Calibra las referencias de exposición y escenarios de estrés en Riesgo y Simulador.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    {RISK_OPTIONS.map((opt) => {
                                        const Icon = opt.icon
                                        const active = riskProfile === opt.value
                                        return (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => handleRiskChange(opt.value)}
                                                aria-pressed={active}
                                                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-2 ${
                                                    active
                                                        ? 'bg-[var(--pv2-accent-soft)] border-[var(--pv2-accent-border)] text-[var(--pv2-ink-strong)]'
                                                        : 'bg-white/[0.02] border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:border-white/20 hover:text-[var(--pv2-ink-strong)]'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <Icon
                                                        className={`w-4 h-4 ${active ? 'text-[var(--pv2-accent)]' : ''}`}
                                                        aria-hidden="true"
                                                    />
                                                    {active && (
                                                        <span className="pv2-mono text-[10px] font-semibold text-[var(--pv2-positive)]">
                                                            ACTIVO
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">{opt.label}</p>
                                                <p className="text-xs text-[var(--pv2-muted)] leading-snug">{opt.desc}</p>
                                            </button>
                                        )
                                    })}
                                </div>
                            </section>

                            {/* Motor en vivo, efectos visuales y telemetría */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                    Rendimiento, motor en vivo y asistencia
                                </h2>

                                <EffectsSetting />

                                <div className="pv2-dash-well p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            Frecuencia de actualización en vivo
                                        </h3>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Intervalo de polling para cotizaciones y valuación en tiempo real.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2.5 shrink-0">
                                        {!profile.isPro && (
                                            <span className="pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]">
                                                SOLO PRO
                                            </span>
                                        )}
                                        <select
                                            aria-label="Frecuencia de actualización"
                                            value={refreshInterval}
                                            disabled={!profile.isPro}
                                            onChange={(e) => setRefreshInterval(Number(e.target.value))}
                                            className="min-h-[40px] rounded-xl bg-[#090c0b] border border-[var(--pv2-line-strong)] px-3 py-2 pv2-mono text-xs text-[var(--pv2-ink-strong)] disabled:opacity-45"
                                        >
                                            <option value={3}>3 seg</option>
                                            <option value={5}>5 seg</option>
                                            <option value={15}>15 seg</option>
                                            <option value={60}>60 seg</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pv2-dash-well p-4 sm:p-5 flex items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            Telemetría anónima de errores
                                        </h3>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Permite detectar fallas técnicas sin enviar datos de tu portafolio.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={telemetry}
                                        aria-label="Telemetría anónima de errores"
                                        disabled={savingTelemetry}
                                        onClick={handleTelemetryToggle}
                                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                            telemetry ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                                telemetry ? 'translate-x-5' : 'translate-x-0.5'
                                            }`}
                                        />
                                    </button>
                                </div>

                                <div className="pv2-dash-well p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                            Recorrido guiado del dashboard
                                        </h3>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Volvé a reproducir la guía paso a paso por todas las herramientas.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => window.dispatchEvent(new Event('restart-tour'))}
                                        className="pv2-btn-secondary px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 shrink-0 cursor-pointer w-fit"
                                    >
                                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                                        <span>Reiniciar tutorial</span>
                                    </button>
                                </div>
                            </section>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════
                        TAB 2: SUSCRIPCIÓN Y PAGOS (CANCELACIÓN CLARA)
                       ═══════════════════════════════════════════════ */}
                    {activeSection === 'billing' && (
                        <div className="space-y-5">
                            {profile.isPro ? (
                                <section className="pv2-dash-stage p-5 sm:p-7 space-y-6">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 rounded-xl bg-[var(--pv2-accent-soft)] border border-[var(--pv2-accent-border)] flex items-center justify-center text-[var(--pv2-accent)] shrink-0">
                                                <Crown className="w-5 h-5" aria-hidden="true" />
                                            </div>
                                            <div>
                                                <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                    PRAGMA.investments PRO
                                                </h2>
                                                <p className="text-xs text-[var(--pv2-muted)]">
                                                    {hasAutoRenew
                                                        ? 'Suscripción activa con renovación automática vía Mercado Pago.'
                                                        : 'Acceso PRO vigente hasta finalizar el período ya abonado.'}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`pv2-mono text-[11px] font-semibold px-3 py-1 rounded-full ${
                                                hasAutoRenew
                                                    ? 'bg-[var(--pv2-positive-soft)] text-[var(--pv2-positive)]'
                                                    : 'bg-[var(--pv2-warning-soft)] text-[var(--pv2-warning)]'
                                            }`}
                                        >
                                            {hasAutoRenew ? 'ACTIVA · AUTO-RENOVACIÓN' : 'SIN RENOVACIÓN AUTOMÁTICA'}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div className="pv2-dash-well p-4 space-y-1">
                                            <span className="text-[11px] text-[var(--pv2-faint)] flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                                {hasAutoRenew ? 'Próximo vencimiento' : 'Acceso vigente hasta'}
                                            </span>
                                            <p className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                {profile.proExpiresAt ? formatDateTimeEs(profile.proExpiresAt) : 'Activo sin fecha'}
                                            </p>
                                        </div>
                                        <div className="pv2-dash-well p-4 space-y-1">
                                            <span className="text-[11px] text-[var(--pv2-faint)] flex items-center gap-1.5">
                                                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                                                Procesador
                                            </span>
                                            <p className="pv2-mono text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                Mercado Pago
                                            </p>
                                        </div>
                                        <div className="pv2-dash-well p-4 space-y-1">
                                            <span className="text-[11px] text-[var(--pv2-faint)] flex items-center gap-1.5">
                                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                Beneficios PRO
                                            </span>
                                            <p className="text-xs text-[var(--pv2-ink)]">
                                                Alertas, backtesting, Excel y backup mensual
                                            </p>
                                        </div>
                                    </div>

                                    {/* Gestión de baja / cancelación */}
                                    <div className="pt-2 border-t border-[var(--pv2-line)]">
                                        {hasAutoRenew ? (
                                            !showCancelConfirm ? (
                                                <div className="flex flex-wrap items-center justify-between gap-3">
                                                    <p className="text-xs text-[var(--pv2-muted)] max-w-lg">
                                                        Podés cancelar la renovación automática en un clic cuando quieras. No se vuelven a realizar débitos futuros.
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowCancelConfirm(true)}
                                                        className="px-4 py-2 rounded-xl border border-red-500/35 bg-[var(--pv2-negative-soft)] text-xs font-semibold text-[var(--pv2-negative)] hover:bg-red-500/20 transition-colors inline-flex items-center gap-2 cursor-pointer"
                                                    >
                                                        <XCircle className="w-4 h-4" aria-hidden="true" />
                                                        <span>Cancelar renovación automática</span>
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="rounded-xl border border-red-500/35 bg-red-950/20 p-4 space-y-3">
                                                    <p className="text-sm font-medium text-[var(--pv2-ink-strong)]">
                                                        ¿Confirmar cancelación de renovación?
                                                    </p>
                                                    <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
                                                        Detenemos el cobro automático en Mercado Pago inmediatamente y seguís usando PRAGMA PRO hasta el{' '}
                                                        <strong className="text-[var(--pv2-ink-strong)]">
                                                            {profile.proExpiresAt ? formatDateTimeEs(profile.proExpiresAt) : 'fin del ciclo actual'}
                                                        </strong>.
                                                    </p>
                                                    <div className="flex flex-wrap gap-2.5">
                                                        <button
                                                            type="button"
                                                            onClick={handleCancelSubscription}
                                                            disabled={cancelling}
                                                            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                                                        >
                                                            {cancelling ? 'Cancelando…' : 'Sí, cancelar renovación'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowCancelConfirm(false)}
                                                            disabled={cancelling}
                                                            className="pv2-btn-secondary px-4 py-2 rounded-xl text-xs font-medium cursor-pointer"
                                                        >
                                                            Mantener suscripción
                                                        </button>
                                                    </div>
                                                </div>
                                            )
                                        ) : (
                                            <div className="rounded-xl border border-amber-400/25 bg-[var(--pv2-warning-soft)] p-4 flex items-start gap-3">
                                                <AlertTriangle className="w-4 h-4 text-[var(--pv2-warning)] shrink-0 mt-0.5" aria-hidden="true" />
                                                <div className="text-xs text-[var(--pv2-ink)] leading-relaxed">
                                                    <p className="font-semibold text-[var(--pv2-ink-strong)]">
                                                        Tu suscripción no tiene renovación automática activa
                                                    </p>
                                                    <p className="text-[var(--pv2-muted)] mt-0.5">
                                                        Si necesitás asistencia adicional o revisar tu comprobante, escribinos a{' '}
                                                        <a href="mailto:help.pragma@gmail.com" className="underline text-[var(--pv2-ink-strong)]">
                                                            help.pragma@gmail.com
                                                        </a>{' '}
                                                        o consultá{' '}
                                                        <Link href="/legal/reembolsos" className="underline text-[var(--pv2-ink-strong)]">
                                                            Arrepentimiento y Reembolsos
                                                        </Link>.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            ) : (
                                <section className="pv2-dash-stage p-5 sm:p-7 space-y-5">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="space-y-1.5 max-w-xl">
                                            <h2 className="pv2-heading text-lg text-[var(--pv2-ink-strong)]">
                                                Pasate a PRAGMA.investments PRO
                                            </h2>
                                            <p className="text-xs sm:text-sm text-[var(--pv2-muted)] leading-relaxed">
                                                Desbloqueá alertas de precio por email, frecuencia en vivo ajustable, exportación avanzada en Excel (.xlsx) y backup mensual automático.
                                            </p>
                                        </div>
                                        <Link
                                            href="/pricing"
                                            className="pv2-btn-secondary px-3.5 py-2 rounded-xl text-xs font-medium shrink-0"
                                        >
                                            Ver detalle de planes
                                        </Link>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[var(--pv2-ink)]">
                                        {[
                                            'Alertas de precio y concentración en tiempo real',
                                            'Exportación diagnóstica completa a Excel (.xlsx)',
                                            'Frecuencia de polling configurable hasta 3 seg',
                                            'Backup mensual automático enviado a tu email',
                                        ].map((feat) => (
                                            <div key={feat} className="pv2-dash-well px-3.5 py-2.5 flex items-center gap-2.5">
                                                <CheckCircle2 className="w-4 h-4 text-[var(--pv2-positive)] shrink-0" aria-hidden="true" />
                                                <span>{feat}</span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        <button
                                            type="button"
                                            onClick={handleUpgradePro}
                                            disabled={upgrading}
                                            className="pv2-btn-white px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
                                        >
                                            {upgrading && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                                            <span>{upgrading ? 'Conectando con Mercado Pago…' : 'Activar PRO mensual'}</span>
                                        </button>
                                    </div>
                                    <CheckoutLegalNote />
                                </section>
                            )}

                            {/* Historial de Pagos */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-[var(--pv2-muted)]" aria-hidden="true" />
                                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Historial de pagos
                                        </h2>
                                    </div>
                                    <span className="pv2-mono text-xs text-[var(--pv2-faint)]">
                                        {payments.length} registros
                                    </span>
                                </div>

                                {payments.length === 0 ? (
                                    <p className="text-xs text-[var(--pv2-muted)] py-3">
                                        Todavía no registrás pagos en tu cuenta.
                                    </p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse text-xs">
                                            <thead>
                                                <tr className="border-b border-[var(--pv2-line)] text-[11px] text-[var(--pv2-faint)]">
                                                    <th className="py-2 pr-3 font-medium">Fecha</th>
                                                    <th className="py-2 px-3 font-medium">Estado</th>
                                                    <th className="py-2 px-3 font-medium">Método</th>
                                                    <th className="py-2 pl-3 font-medium text-right">Monto</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--pv2-line-soft)]">
                                                {payments.map((p) => {
                                                    const st = PAYMENT_STATUS_BADGE[p.status] ?? PAYMENT_STATUS_BADGE.PENDING
                                                    return (
                                                        <tr key={p.id}>
                                                            <td className="py-2.5 pr-3 pv2-mono text-[var(--pv2-ink)] whitespace-nowrap">
                                                                {formatDateTimeEs(p.createdAt)}
                                                            </td>
                                                            <td className="py-2.5 px-3">
                                                                <span className={`pv2-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>
                                                                    {st.label}
                                                                </span>
                                                            </td>
                                                            <td className="py-2.5 px-3 text-[var(--pv2-muted)]">
                                                                {p.method}
                                                            </td>
                                                            <td className="py-2.5 pl-3 text-right pv2-mono font-semibold text-[var(--pv2-ink-strong)] whitespace-nowrap">
                                                                {p.currency} {p.amount.toLocaleString('es-AR', { maximumFractionDigits: 0 })}
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════
                        TAB 3: EXPORTAR E IMPORTAR
                       ═══════════════════════════════════════════════ */}
                    {activeSection === 'data' && (
                        <div className="space-y-5">
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-5">
                                <div>
                                    <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                        Exportación portátil de tus datos
                                    </h2>
                                    <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                        Tus operaciones son tuyas. Descargalas en cualquier momento en formato abierto o planilla.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <button
                                        type="button"
                                        onClick={handleExportCSV}
                                        className="pv2-dash-well p-4 text-left hover:border-white/20 transition-colors cursor-pointer space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <FileSpreadsheet className="w-4 h-4 text-[var(--pv2-positive)]" aria-hidden="true" />
                                            <span className="pv2-mono text-[10px] text-[var(--pv2-faint)]">.CSV</span>
                                        </div>
                                        <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Operaciones CSV</p>
                                        <p className="text-xs text-[var(--pv2-muted)]">Compatible con Excel y Google Sheets.</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleExportJSON}
                                        className="pv2-dash-well p-4 text-left hover:border-white/20 transition-colors cursor-pointer space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            <Download className="w-4 h-4 text-[var(--pv2-champagne)]" aria-hidden="true" />
                                            <span className="pv2-mono text-[10px] text-[var(--pv2-faint)]">.JSON</span>
                                        </div>
                                        <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Respaldo JSON</p>
                                        <p className="text-xs text-[var(--pv2-muted)]">Estructura completa para re-importar.</p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleExportDiagnosticXlsx}
                                        disabled={exportingXlsx || !profile.isPro}
                                        className="pv2-dash-well p-4 text-left hover:border-white/20 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed space-y-2"
                                    >
                                        <div className="flex items-center justify-between">
                                            {exportingXlsx ? (
                                                <Loader2 className="w-4 h-4 animate-spin text-[var(--pv2-ink-strong)]" aria-hidden="true" />
                                            ) : (
                                                <FileText className="w-4 h-4 text-[var(--pv2-ink-strong)]" aria-hidden="true" />
                                            )}
                                            <span className="pv2-mono text-[10px] text-[var(--pv2-faint)]">
                                                {profile.isPro ? '.XLSX' : 'PRO · .XLSX'}
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold text-[var(--pv2-ink-strong)]">Planilla Diagnóstico</p>
                                        <p className="text-xs text-[var(--pv2-muted)]">Libro multi-hoja de ingresos y egresos.</p>
                                    </button>
                                </div>

                                <div className="pv2-dash-well p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <Archive className="w-4 h-4 text-[var(--pv2-muted)] mt-0.5 shrink-0" aria-hidden="true" />
                                        <div>
                                            <h3 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">
                                                Backup automático mensual por email
                                            </h3>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                                Te enviamos un CSV con tus operaciones una vez al mes a {profile.email}.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={backupEnabled}
                                        aria-label="Backup automático mensual"
                                        onClick={handleBackupToggle}
                                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                            backupEnabled ? 'bg-[var(--pv2-accent)]' : 'bg-white/[0.16]'
                                        }`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                                                backupEnabled ? 'translate-x-5' : 'translate-x-0.5'
                                            }`}
                                        />
                                    </button>
                                </div>
                            </section>

                            {/* Importar operaciones */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Importar operaciones desde archivo
                                        </h2>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Detectamos registros duplicados antes de escribir en tu base.
                                        </p>
                                    </div>
                                    <select
                                        aria-label="Formato o broker de origen"
                                        value={importBroker}
                                        onChange={(e) => setImportBroker(e.target.value)}
                                        className="min-h-[38px] rounded-xl bg-[#090c0b] border border-[var(--pv2-line-strong)] px-3 py-1.5 text-xs text-[var(--pv2-ink-strong)]"
                                    >
                                        {BROKER_OPTIONS.map((b) => (
                                            <option key={b.value} value={b.value}>
                                                {b.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <label
                                    onDragOver={(e) => {
                                        e.preventDefault()
                                        setIsDragging(true)
                                    }}
                                    onDragLeave={(e) => {
                                        e.preventDefault()
                                        setIsDragging(false)
                                    }}
                                    onDrop={async (e) => {
                                        e.preventDefault()
                                        setIsDragging(false)
                                        const file = e.dataTransfer.files?.[0]
                                        if (!file) return
                                        if (!file.name.toLowerCase().endsWith('.csv') && !file.name.toLowerCase().endsWith('.json')) {
                                            toast.error({ title: 'Formato inválido', description: 'Subí únicamente .csv o .json' })
                                            return
                                        }
                                        await inspectSelectedFile(file)
                                    }}
                                    className={`flex flex-col items-center justify-center w-full min-h-[124px] rounded-xl border-2 border-dashed transition-colors cursor-pointer p-4 text-center ${
                                        isDragging
                                            ? 'border-[var(--pv2-accent)] bg-[var(--pv2-accent-soft)]'
                                            : importFile
                                              ? 'border-white/25 bg-white/[0.04]'
                                              : 'border-[var(--pv2-line-strong)] hover:border-white/25 hover:bg-white/[0.02]'
                                    }`}
                                >
                                    <input
                                        type="file"
                                        accept=".csv,.json"
                                        className="hidden"
                                        onChange={async (e) => {
                                            const file = e.target.files?.[0]
                                            if (file) await inspectSelectedFile(file)
                                        }}
                                    />
                                    {importFile ? (
                                        <div className="space-y-1">
                                            <CheckCircle2 className="w-6 h-6 text-[var(--pv2-positive)] mx-auto" aria-hidden="true" />
                                            <p className="pv2-mono text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                {importFile.name}
                                            </p>
                                            {importRecordCount !== null && (
                                                <p className="text-xs text-[var(--pv2-muted)]">
                                                    {importRecordCount.toLocaleString('es-AR')} registros detectados
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="space-y-1.5">
                                            <Upload className="w-6 h-6 text-[var(--pv2-muted)] mx-auto" aria-hidden="true" />
                                            <p className="text-xs font-medium text-[var(--pv2-ink-strong)]">
                                                Elegí un archivo o arrastralo acá (.csv o .json)
                                            </p>
                                        </div>
                                    )}
                                </label>

                                {importFile && !conflictStats && (
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleAnalyzeImport}
                                            disabled={analyzingImport || importingRows}
                                            className="flex-1 min-h-[40px] rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                        >
                                            {(analyzingImport || importingRows) && (
                                                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                                            )}
                                            <span>
                                                {analyzingImport
                                                    ? 'Analizando duplicados…'
                                                    : importingRows
                                                      ? 'Sincronizando…'
                                                      : 'Analizar e importar'}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Quitar archivo seleccionado"
                                            onClick={() => {
                                                setImportFile(null)
                                                setParsedImportRows(null)
                                                setImportRecordCount(null)
                                            }}
                                            className="min-h-[40px] px-3 rounded-xl border border-[var(--pv2-line)] text-[var(--pv2-muted)] hover:text-white cursor-pointer"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                {conflictStats && parsedImportRows && (
                                    <div className="rounded-xl border border-amber-400/35 bg-[var(--pv2-warning-soft)] p-4 space-y-3">
                                        <p className="text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                            Se detectaron {conflictStats.duplicateCount} operaciones repetidas y {conflictStats.validCount} nuevas.
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => executeImport(parsedImportRows, 'skip')}
                                                className="px-3.5 py-2 rounded-lg bg-[#f8faf8] text-[#080a09] text-xs font-semibold cursor-pointer"
                                            >
                                                Importar solo nuevas ({conflictStats.validCount})
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => executeImport(parsedImportRows, 'force')}
                                                className="px-3.5 py-2 rounded-lg border border-red-500/35 bg-[var(--pv2-negative-soft)] text-xs font-semibold text-[var(--pv2-negative)] cursor-pointer"
                                            >
                                                Forzar todas
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConflictStats(null)}
                                                className="px-3 py-2 rounded-lg text-xs text-[var(--pv2-muted)] hover:text-white cursor-pointer"
                                            >
                                                Cancelar
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Últimas exportaciones */}
                            {exportHistory.length > 0 && (
                                <section className="pv2-dash-panel p-5 sm:p-6 space-y-3">
                                    <h3 className="text-xs pv2-mono uppercase tracking-[0.14em] text-[var(--pv2-faint)]">
                                        Historial local de descargas
                                    </h3>
                                    <div className="divide-y divide-[var(--pv2-line-soft)]">
                                        {exportHistory.map((item, idx) => (
                                            <div key={`${item.date}-${idx}`} className="py-2 flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="pv2-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/[0.08] text-[var(--pv2-ink-strong)]">
                                                        .{item.format}
                                                    </span>
                                                    <span className="text-[var(--pv2-muted)]">{formatDateTimeEs(item.date)}</span>
                                                </div>
                                                <span className="pv2-mono text-[var(--pv2-ink)]">
                                                    {item.count.toLocaleString('es-AR')} reg.
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════
                        TAB 4: REGISTRO DE ACTIVIDAD
                       ═══════════════════════════════════════════════ */}
                    {activeSection === 'activity' && (
                        <div className="space-y-5">
                            {/* Resumen auditado */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {[
                                    { label: 'Portafolios', val: counts.portfolios },
                                    { label: 'Operaciones', val: counts.transactions },
                                    { label: 'Tesis escritas', val: counts.theses },
                                    { label: 'Alertas activas', val: counts.alerts },
                                ].map((c) => (
                                    <div key={c.label} className="pv2-dash-panel p-4 space-y-1">
                                        <p className="text-[11px] text-[var(--pv2-muted)]">{c.label}</p>
                                        <p className="pv2-mono text-xl font-semibold text-[var(--pv2-ink-strong)]">
                                            {c.val.toLocaleString('es-AR')}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Portafolios registrados */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-3">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <Briefcase className="w-4 h-4 text-[var(--pv2-champagne)]" aria-hidden="true" />
                                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Cuentas y portafolios
                                        </h2>
                                    </div>
                                    <Link
                                        href="/dashboard/portfolios/new"
                                        className="text-xs font-medium text-[var(--pv2-accent)] hover:underline"
                                    >
                                        Administrar portafolios
                                    </Link>
                                </div>
                                {portfolios.length === 0 ? (
                                    <p className="text-xs text-[var(--pv2-muted)]">Sin portafolios creados aún.</p>
                                ) : (
                                    <div className="divide-y divide-[var(--pv2-line-soft)]">
                                        {portfolios.map((pt) => (
                                            <div key={pt.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-[var(--pv2-ink-strong)] truncate">{pt.name}</p>
                                                    <p className="text-[11px] text-[var(--pv2-faint)]">
                                                        Creada el {formatDateTimeEs(pt.createdAt)} · Moneda {pt.currency}
                                                    </p>
                                                </div>
                                                <span className="pv2-mono text-[var(--pv2-muted)] shrink-0">
                                                    {pt.txCount.toLocaleString('es-AR')} ops
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* Bitácora cronológica filtrable */}
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                            Bitácora de movimientos y eventos
                                        </h2>
                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5">
                                            Últimas operaciones, pagos, alertas disparadas y exportaciones.
                                        </p>
                                    </div>
                                    <input
                                        type="search"
                                        aria-label="Filtrar registro de actividad"
                                        value={activityQuery}
                                        onChange={(e) => setActivityQuery(e.target.value)}
                                        placeholder="Buscar símbolo, tesis o evento…"
                                        className="w-full sm:w-56 min-h-[36px] rounded-xl bg-black/45 border border-[var(--pv2-line)] px-3 py-1.5 text-xs text-[var(--pv2-ink-strong)] placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-[var(--pv2-accent)]"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {(
                                        [
                                            { id: 'ALL', label: 'Todo' },
                                            { id: 'TX', label: 'Operaciones' },
                                            { id: 'PAY', label: 'Pagos' },
                                            { id: 'NOTIF', label: 'Notificaciones' },
                                            { id: 'EXPORT', label: 'Exportaciones' },
                                        ] as const
                                    ).map((tab) => (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActivityFilter(tab.id)}
                                            className={`px-3 py-1 rounded-lg text-xs transition-colors cursor-pointer ${
                                                activityFilter === tab.id
                                                    ? 'bg-[#f8faf8] text-[#080a09] font-semibold'
                                                    : 'bg-white/[0.04] text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)]'
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>

                                {unifiedActivity.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[var(--pv2-line)] p-6 text-center text-xs text-[var(--pv2-muted)]">
                                        Sin eventos que coincidan con ese filtro.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[var(--pv2-line-soft)]">
                                        {unifiedActivity.map((entry) => (
                                            <div key={entry.id} className="py-3 flex flex-wrap items-start justify-between gap-3">
                                                <div className="flex items-start gap-3 min-w-0">
                                                    {entry.kind === 'TX' && entry.symbol ? (
                                                        <AssetLogo
                                                            symbol={entry.symbol}
                                                            type={toLogoKind(entry.assetType || 'STOCK', entry.symbol)}
                                                            className="w-8 h-8 shrink-0 mt-0.5"
                                                        />
                                                    ) : (
                                                        <span
                                                            aria-hidden="true"
                                                            className={`w-8 h-8 rounded-lg border pv2-mono text-[10px] font-semibold tracking-wider flex items-center justify-center shrink-0 mt-0.5 ${
                                                                entry.kind === 'PAY'
                                                                    ? 'bg-[var(--pv2-champagne-soft)] border-[var(--pv2-champagne-border)] text-[var(--pv2-champagne)]'
                                                                    : entry.kind === 'NOTIF' && entry.ledgerCode === 'ALR'
                                                                      ? 'bg-[var(--pv2-warning-soft)] border-[var(--pv2-warning)]/30 text-[var(--pv2-warning)]'
                                                                      : 'bg-white/[0.04] border-[var(--pv2-line)] text-[var(--pv2-ink)]'
                                                            }`}
                                                        >
                                                            {entry.ledgerCode}
                                                        </span>
                                                    )}
                                                    <div className="min-w-0">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            {entry.href ? (
                                                                <Link
                                                                    href={entry.href}
                                                                    className="text-xs font-semibold text-[var(--pv2-ink-strong)] hover:text-[var(--pv2-accent)] transition-colors"
                                                                >
                                                                    {entry.title}
                                                                </Link>
                                                            ) : (
                                                                <p className="text-xs font-semibold text-[var(--pv2-ink-strong)]">
                                                                    {entry.title}
                                                                </p>
                                                            )}
                                                            <span className={`pv2-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${entry.badgeClass}`}>
                                                                {entry.badge}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-[var(--pv2-muted)] mt-0.5 line-clamp-2">
                                                            {entry.detail}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="pv2-mono text-[11px] text-[var(--pv2-faint)] shrink-0">
                                                    {formatDateTimeEs(entry.timestamp)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}

                    {/* ═══════════════════════════════════════════════
                        TAB 5: SEGURIDAD Y CUENTA
                       ═══════════════════════════════════════════════ */}
                    {activeSection === 'account' && (
                        <div className="space-y-5">
                            <section className="pv2-dash-panel p-5 sm:p-6 space-y-4">
                                <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
                                    Sesión y respaldo legal
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div className="pv2-dash-well p-4 space-y-1">
                                        <p className="text-[var(--pv2-faint)]">Identidad activa</p>
                                        <p className="pv2-mono font-semibold text-[var(--pv2-ink-strong)] truncate">
                                            {profile.email}
                                        </p>
                                    </div>
                                    <div className="pv2-dash-well p-4 space-y-1">
                                        <p className="text-[var(--pv2-faint)]">Última actividad registrada</p>
                                        <p className="pv2-mono font-semibold text-[var(--pv2-ink-strong)]">
                                            {profile.lastSeenAt ? formatDateTimeEs(profile.lastSeenAt) : 'Hoy'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--pv2-line)]">
                                    <div className="flex flex-wrap gap-3 text-xs text-[var(--pv2-muted)]">
                                        <Link href="/legal/privacidad" className="hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">
                                            Privacidad
                                        </Link>
                                        <Link href="/legal/terminos" className="hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">
                                            Términos
                                        </Link>
                                        <Link href="/legal/condiciones-venta" className="hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">
                                            Condiciones PRO
                                        </Link>
                                        <Link href="/legal/eliminar-cuenta" className="hover:text-[var(--pv2-ink-strong)] underline underline-offset-2">
                                            Qué se borra al darte de baja
                                        </Link>
                                    </div>
                                    <div className="w-40">
                                        <LogoutButton />
                                    </div>
                                </div>
                            </section>

                            {/* Zona de Peligro */}
                            <section className="rounded-2xl border border-red-500/30 bg-red-950/15 p-5 sm:p-6 space-y-5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex items-start gap-3">
                                        <Trash2 className="w-5 h-5 text-[var(--pv2-negative)] shrink-0 mt-0.5" aria-hidden="true" />
                                        <div>
                                            <h2 className="pv2-heading text-base text-[var(--pv2-negative)]">
                                                Eliminar cuenta definitivamente
                                            </h2>
                                            <p className="text-xs text-[var(--pv2-muted)] mt-1 max-w-xl leading-relaxed">
                                                Cancela tu renovación en Mercado Pago y elimina de forma permanente tu perfil, portafolios, operaciones, tesis, alertas y diagnósticos (Ley 25.326). Solo conservamos el archivo fiscal anónimo de pagos.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleExportCSV}
                                        className="pv2-btn-secondary px-3.5 py-2 rounded-xl text-xs font-medium shrink-0 cursor-pointer"
                                    >
                                        Descargar CSV antes
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setDeleteTermsAccepted((prev) => !prev)}
                                    className="flex items-center gap-3 text-left text-xs text-[var(--pv2-ink)] cursor-pointer"
                                >
                                    <span
                                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                            deleteTermsAccepted
                                                ? 'bg-red-600 border-red-600 text-white'
                                                : 'border-red-500/45 bg-black/40'
                                        }`}
                                    >
                                        {deleteTermsAccepted && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                                    </span>
                                    <span>Entiendo que esta acción no se puede revertir ni recuperar.</span>
                                </button>

                                {deleteTermsAccepted && (
                                    <div className="space-y-2 max-w-sm">
                                        <label htmlFor="confirm-delete-input" className="text-xs text-[var(--pv2-muted)] block">
                                            Escribí <span className="pv2-mono text-[var(--pv2-negative)] font-semibold">ELIMINAR</span> para confirmar:
                                        </label>
                                        <input
                                            id="confirm-delete-input"
                                            type="text"
                                            value={deleteConfirmText}
                                            onChange={(e) => setDeleteConfirmText(e.target.value)}
                                            placeholder="ELIMINAR"
                                            className="w-full min-h-[40px] rounded-xl bg-black/55 border border-red-500/35 px-3.5 py-2 pv2-mono text-xs text-white placeholder:text-[var(--pv2-faint)] focus:outline-none focus:border-red-400"
                                        />
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={handleDeleteAccount}
                                    disabled={!deleteTermsAccepted || deleteConfirmText !== 'ELIMINAR' || deletingAccount}
                                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {deletingAccount ? 'Eliminando registros…' : 'Eliminar mi cuenta permanentemente'}
                                </button>
                            </section>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
