'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Check, X, Loader2 } from 'lucide-react'

interface CheckoutFormProps {
  isLoggedIn: boolean
  isPro?: boolean
  period?: 'monthly' | 'quarterly'
  onPeriodChange?: (period: 'monthly' | 'quarterly') => void
}

export default function CheckoutForm({
  isLoggedIn,
  isPro = false,
  period = 'monthly',
  onPeriodChange
}: CheckoutFormProps) {
  const [invitationCode, setInvitationCode] = useState('')
  const [validatingCode, setValidatingCode] = useState(false)
  const [codeValidation, setCodeValidation] = useState<{
    valid: boolean
    discountPct: number
    validityMonths: number
    description?: string
    error?: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const handleValidateCode = async () => {
    if (!invitationCode.trim()) {
      setCodeValidation(null)
      return
    }

    setValidatingCode(true)
    try {
      const res = await fetch(`/api/invitations/validate?code=${encodeURIComponent(invitationCode)}`)
      const result = await res.json()
      setCodeValidation(result)
    } catch (error) {
      setCodeValidation({
        valid: false,
        discountPct: 0,
        validityMonths: 0,
        error: 'Error validando código'
      })
    } finally {
      setValidatingCode(false)
    }
  }

  const handleCheckout = async () => {
    if (!isLoggedIn) {
      window.location.href = '/auth?plan=pro'
      return
    }

    if (isPro) {
      alert('Ya tienes una suscripción activa')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          period,
          invitationCode: codeValidation?.valid ? invitationCode : null
        })
      })

      if (!res.ok) {
        alert('Error al crear checkout')
        return
      }

      const { init_point } = await res.json()
      if (init_point) {
        window.location.href = init_point
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('Error al procesar checkout')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Período selector */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Período de Suscripción</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button
              variant={period === 'monthly' ? 'default' : 'outline'}
              onClick={() => onPeriodChange?.('monthly')}
              className="flex-1"
            >
              Mensual
            </Button>
            <Button
              variant={period === 'quarterly' ? 'default' : 'outline'}
              onClick={() => onPeriodChange?.('quarterly')}
              className="flex-1"
            >
              Trimestral (20% desc.)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Código de invitación */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Código de Invitación (opcional)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Ingresa tu código de invitación"
              value={invitationCode}
              onChange={(e) => {
                setInvitationCode(e.target.value.toUpperCase())
                setCodeValidation(null)
              }}
              disabled={validatingCode}
            />
            <Button
              onClick={handleValidateCode}
              disabled={!invitationCode.trim() || validatingCode}
              variant="outline"
            >
              {validatingCode ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                'Validar'
              )}
            </Button>
          </div>

          {codeValidation && (
            <div
              className={`p-3 rounded-lg flex items-start gap-2 ${
                codeValidation.valid
                  ? 'bg-emerald-500/10 border border-emerald-500/30'
                  : 'bg-red-500/10 border border-red-500/30'
              }`}
            >
              {codeValidation.valid ? (
                <Check className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <X className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              )}
              <div className="text-sm">
                {codeValidation.valid ? (
                  <div>
                    <p className="font-semibold text-emerald-400">
                      ¡Código válido! {codeValidation.discountPct}% de descuento por {codeValidation.validityMonths} meses
                    </p>
                    {codeValidation.description && (
                      <p className="text-emerald-300/70 text-xs mt-1">{codeValidation.description}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-red-400">{codeValidation.error}</p>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Botón checkout */}
      <Button
        onClick={handleCheckout}
        disabled={loading || isPro}
        className="w-full py-6 text-lg"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Procesando...
          </>
        ) : isPro ? (
          'Ya eres PRO'
        ) : (
          'Continuar a Pago'
        )}
      </Button>
    </div>
  )
}
