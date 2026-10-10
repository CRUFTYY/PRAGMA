'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
      <div className="p-8 text-zinc-400 text-sm animate-pulse">Cargando códigos…</div>
    )
  }

  return (
    <div className="space-y-6 p-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Códigos de Invitación</h1>
        <Button onClick={() => { resetForm(); setShowForm(true) }} className="gap-2">
          <Plus className="w-4 h-4" />
          Nuevo Código
        </Button>
      </div>

      {pageError && (
        <ErrorBanner message={pageError} onClose={() => setPageError(null)} />
      )}

      {showForm && (
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle>{editingId ? 'Editar' : 'Crear'} Código</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <ErrorBanner message={formError} onClose={() => setFormError(null)} />
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Código</label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      placeholder="EARLY2025"
                      disabled={!!editingId}
                      required
                    />
                    {!editingId && (
                      <Button type="button" variant="outline" size="icon" onClick={generateCode} title="Generar código aleatorio">
                        <Shuffle className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Descuento (%)</label>
                  <Input
                    type="number"
                    value={formData.discountPct}
                    onChange={(e) => setFormData({ ...formData, discountPct: e.target.value })}
                    placeholder="20"
                    min="0"
                    max="100"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Válido por (meses)</label>
                  <Input
                    type="number"
                    value={formData.validityMonths}
                    onChange={(e) => setFormData({ ...formData, validityMonths: e.target.value })}
                    placeholder="3"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Máx. usos (opcional)</label>
                  <Input
                    type="number"
                    value={formData.maxUses}
                    onChange={(e) => setFormData({ ...formData, maxUses: e.target.value })}
                    placeholder="100"
                    min="1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Expira el (opcional)</label>
                  <Input
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Descripción</label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Ej: Descuento early bird"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1" disabled={submitting}>
                  {submitting ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear código'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm} className="flex-1" disabled={submitting}>
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {codes.map((code) => (
          <Card key={code.id} className="bg-slate-900 border-slate-700">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <code className="text-lg font-mono font-bold text-emerald-400">{code.code}</code>
                    <button
                      onClick={() => copyToClipboard(code.code)}
                      className="touch-target p-1 hover:bg-slate-700 rounded"
                      title="Copiar enlace de referido"
                    >
                      {copiedCode === code.code
                        ? <Check className="w-4 h-4 text-emerald-400" />
                        : <Copy className="w-4 h-4 text-slate-400" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-4 text-sm text-slate-300">
                    <div><span className="text-slate-400">Descuento:</span> {Number(code.discount_pct)}%</div>
                    <div><span className="text-slate-400">Duración:</span> {code.validity_months} meses</div>
                    <div><span className="text-slate-400">Usos:</span> {code.used_count}{code.max_uses ? ` / ${code.max_uses}` : ''}</div>
                    <div>
                      <span className="text-slate-400">Estado:</span>{' '}
                      <span className={code.is_active ? 'text-emerald-400' : 'text-red-400'}>
                        {code.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                  </div>
                  {code.description && (
                    <p className="text-sm text-slate-400 mt-2">{code.description}</p>
                  )}
                  {code.expires_at && (
                    <p className="text-xs text-slate-500 mt-1">
                      Expira: {new Date(code.expires_at).toLocaleDateString('es-AR')}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => handleEdit(code)} variant="ghost" size="sm" className="gap-1">
                    <Edit className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    onClick={() => handleDelete(code.id, code.code)}
                    variant="ghost"
                    size="sm"
                    className="gap-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {codes.length === 0 && !showForm && !pageError && (
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6 text-center text-slate-400">
            No hay códigos de invitación. Creá uno para comenzar.
          </CardContent>
        </Card>
      )}
    </div>
  )
}
