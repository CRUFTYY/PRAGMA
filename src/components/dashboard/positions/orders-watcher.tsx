'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { evaluatePendingOrdersAction } from '@/app/dashboard/positions/orders-actions'

const POLL_INTERVAL_MS    = 20_000   // cada 20s (era 45s)
const MIN_BETWEEN_RUNS_MS = 10_000   // mínimo 10s entre ejecuciones

/**
 * Mientras el usuario tiene la app abierta, chequea órdenes TP/SL pendientes.
 * Toda la evaluación corre en el server action — UNA sola pasada de precios
 * por símbolo, sin double-fetch ni double condition-check.
 */
export function OrdersWatcher() {
    const router      = useRouter()
    const lastRunRef  = useRef<number>(0)
    const inFlightRef = useRef(false)

    useEffect(() => {
        let cancelled = false

        async function runOnce() {
            if (inFlightRef.current) return
            const now = Date.now()
            if (now - lastRunRef.current < MIN_BETWEEN_RUNS_MS) return
            lastRunRef.current = now
            inFlightRef.current = true
            try {
                const res = await evaluatePendingOrdersAction()
                if (cancelled) return

                if (res.triggered > 0) {
                    toast.success(
                        res.triggered === 1
                            ? '1 orden TP/SL ejecutada'
                            : `${res.triggered} órdenes TP/SL ejecutadas`,
                        { description: 'Revisá tus posiciones.' }
                    )
                    router.refresh()
                }

                if (res.failed > 0) {
                    const symbols = [...new Set(res.details.map(d => d.symbol))].join(', ')
                    toast.error(
                        `${res.failed} orden${res.failed > 1 ? 'es' : ''} TP/SL fallaron`,
                        { description: symbols || 'Ver consola para detalles.' }
                    )
                }
            } catch (e) {
                console.warn('[OrdersWatcher] tick error:', e)
            } finally {
                inFlightRef.current = false
            }
        }

        // Primera corrida a los 3s del montaje
        const initial  = setTimeout(runOnce, 3_000)
        const interval = setInterval(runOnce, POLL_INTERVAL_MS)

        const onVisible = () => { if (document.visibilityState === 'visible') runOnce() }
        document.addEventListener('visibilitychange', onVisible)
        window.addEventListener('focus', runOnce)

        return () => {
            cancelled = true
            clearTimeout(initial)
            clearInterval(interval)
            document.removeEventListener('visibilitychange', onVisible)
            window.removeEventListener('focus', runOnce)
        }
    }, [router])

    return null
}
