'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2, Edit, Copy, Check, Shuffle, AlertCircle, X } from 'lucide-react'

interface InvitationCode {
  id: string
  code: string
  discount_pct: number
  validity_months: number
  is_active: boolean
  created_at: string
  expires_at: string | null
  max_uses: number | null
  used_count: number
  description: string | null
  _count: { user_invitations: number }
}

function ErrorBanner({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-red-950/60 border border-red-500/30 text-red-300">
      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-red-400" />
      <span className="text-sm flex-1">{message}</span>
      <button aria-label="Cerrar" onClick={onClose} className="text-red-400 hover:text-red-200">
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default function InvitationsPage() {
  const [codes, setCodes] = useState<InvitationCode[]>([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    code: '',
    discountPct: '',
    validityMonths: '',
    maxUses: '',
    expiresAt: '',
    description: ''
  })

  useEffect(() => {
    fetchCodes()
  }, [])

  const fetchCodes = async () => {
    try {
      setPageError(null)
      const res = await fetch('/api/admin/invitation-codes')
      const data = await res.json()
      if (!res.ok) {
        setPageError(data.error ?? `Error ${res.status}`)
        return
      }
      setCodes(data)
    } catch {
      setPageError('Error de red al cargar los códigos')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    setSubmitting(true)

    try {
      const payload = {
        code: formData.code,
        discountPct: parseFloat(formData.discountPct),
        validityMonths: parseInt(formData.validityMonths),
        maxUses: formData.maxUses ? parseInt(formData.maxUses) : null,
        expiresAt: formData.expiresAt || null,
        description: formData.description || null
      }

      const url = editingId
        ? `/api/admin/invitation-codes/${editingId}`
        : '/api/admin/invitation-codes'

      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        setFormError(data.error ?? `Error ${res.status}`)
        return
      }

      await fetchCodes()
      resetForm()
    } catch {
      setFormError('Error de red — verificá tu conexión')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`¿Eliminar el código "${code}"?`)) return
    try {
      const res = await fetch(`/api/admin/invitation-codes/${id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setPageError(data.error ?? `Error ${res.status}`)
        return
      }
      setCodes(prev => prev.filter(c => c.id !== id))
    } catch {
      setPageError('Error de red al eliminar el código')
    }
  }

  const handleEdit = (code: InvitationCode) => {
    setFormError(null)
    setFormData({
      code: code.code,
      discountPct: code.discount_pct.toString(),
      validityMonths: code.validity_months.toString(),
      maxUses: code.max_uses?.toString() || '',
      expiresAt: code.expires_at ? code.expires_at.split('T')[0] : '',
      description: code.description || ''
    })
    setEditingId(code.id)
    setShowForm(true)
  }

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    setFormData(prev => ({ ...prev, code }))
  }

  const resetForm = () => {
    setFormData({ code: '', discountPct: '', validityMonths: '', maxUses: '', expiresAt: '', description: '' })
    setEditingId(null)
    setShowForm(false)
    setFormError(null)
  }

  const copyToClipboard = (code: string) => {
    const link = `${window.location.origin}/?ref=${code}`
    navigator.clipboard.writeText(link)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  if (loading) {
    return (
      <div className="p-8 text-[var(--pv2-muted)] text-sm">Cargando códigos…</div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
            Códigos de Invitación
          </h1>
          <p className="text-sm text-[var(--pv2-muted)] mt-0.5">
            Generá cupones de descuento, promociones y enlaces de referido.
          </p>
        </div>
        <button
          type="button"
          onClick={() => { resetForm(); setShowForm(true) }}
          className="inline-flex h-9 items-center gap-1.5 px-4 rounded-lg bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nuevo Código</span>
        </button>
      </div>

      {pageError && (
        <ErrorBanner message={pageError} onClose={() => setPageError(null)} />
      )}

      {showForm && (
        <div className="pv2-dash-panel p-5 sm:p-6 space-y-4">
          <h2 className="pv2-heading text-base text-[var(--pv2-ink-strong)]">
            {editingId ? 'Editar código' : 'Crear nuevo código'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <ErrorBanner message={formError} onClose={() => setFormError(null)} />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Código</label>
                <div className="flex gap-2">
                  <input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="EARLY2026"
                    disabled={!!editingId}
                    required
                    className="flex-1 h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)] disabled:opacity-50"
                  />
                  {!editingId && (
                    <button
                      type="button"
                      onClick={generateCode}
                      title="Generar código aleatorio"
                      className="w-10 h-10 rounded-xl border border-[var(--pv2-line)] bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center text-[var(--pv2-muted)] hover:text-white cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Descuento (%)</label>
                <input
                  type="number"
                  value={formData.discountPct}
                  onChange={(e) => setFormData({ ...formData, discountPct: e.target.value })}
                  placeholder="20"
                  min="0"
                  max="100"
                  required
                  className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Válido por (meses)</label>
                <input
                  type="number"
                  value={formData.validityMonths}
                  onChange={(e) => setFormData({ ...formData, validityMonths: e.target.value })}
                  placeholder="3"
                  min="1"
                  required
                  className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                />
              </div>
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Máx. usos (opcional)</label>
                <input
                  type="number"
                  value={formData.maxUses}
                  onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                  placeholder="100"
                  min="1"
                  className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Expira el (opcional)</label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] pv2-mono text-xs text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                />
              </div>
              <div>
                <label className="block text-[11px] pv2-mono uppercase text-[var(--pv2-faint)] mb-1">Descripción</label>
                <input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Ej: Descuento lanzamiento"
                  className="w-full h-10 px-3 rounded-xl bg-black/45 border border-[var(--pv2-line-strong)] text-sm text-[var(--pv2-ink-strong)] outline-none focus:border-[var(--pv2-accent)]"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 h-10 rounded-xl bg-[#f8faf8] hover:bg-white text-[#080a09] text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear código'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                disabled={submitting}
                className="flex-1 h-10 rounded-xl border border-[var(--pv2-line)] text-xs text-[var(--pv2-muted)] hover:text-white cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-3.5">
        {codes.map((code) => (
          <div key={code.id} className="pv2-dash-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <code className="pv2-mono text-base font-semibold text-[var(--pv2-positive)]">{code.code}</code>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(code.code)}
                    className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[var(--pv2-muted)] hover:text-white cursor-pointer"
                    title="Copiar enlace de referido"
                    aria-label="Copiar enlace de referido"
                  >
                    {copiedCode === code.code
                      ? <Check className="w-3.5 h-3.5 text-[var(--pv2-positive)]" />
                      : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-[var(--pv2-muted)]">
                  <div><span>Descuento:</span> <strong className="pv2-mono text-[var(--pv2-ink-strong)]">{Number(code.discount_pct)}%</strong></div>
                  <div><span>Duración:</span> <strong className="pv2-mono text-[var(--pv2-ink-strong)]">{code.validity_months}m</strong></div>
                  <div><span>Usos:</span> <strong className="pv2-mono text-[var(--pv2-ink-strong)]">{code.used_count}{code.max_uses ? ` / ${code.max_uses}` : ''}</strong></div>
                  <div>
                    <span>Estado:</span>{' '}
                    <strong className={code.is_active ? 'text-[var(--pv2-positive)]' : 'text-red-400'}>
                      {code.is_active ? 'Activo' : 'Inactivo'}
                    </strong>
                  </div>
                </div>
                {code.description && (
                  <p className="text-xs text-[var(--pv2-muted)]">{code.description}</p>
                )}
                {code.expires_at && (
                  <p className="pv2-mono text-[11px] text-[var(--pv2-faint)]">
                    Expira: {new Date(code.expires_at).toLocaleDateString('es-AR')}
                  </p>
                )}
              </div>

              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(code)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--pv2-line)] text-xs text-[var(--pv2-ink)] hover:bg-white/[0.06] cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(code.id, code.code)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-xs text-red-400 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {codes.length === 0 && !showForm && !pageError && (
        <div className="pv2-dash-panel p-8 text-center text-xs text-[var(--pv2-muted)]">
          No hay códigos de invitación. Creá uno para comenzar.
        </div>
      )}
    </div>
  )
}
