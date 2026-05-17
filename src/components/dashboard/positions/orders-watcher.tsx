'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { evaluatePendingOrdersAction } from '@/app/dashboard/positions/orders-actions'

const POLL_INTERVAL_MS = 45_000
const MIN_INTERVAL_BETWEEN_RUNS_MS = 15_000

/**
 * Mientras el usuario tiene la app abierta, chequea órdenes pendientes (TP/SL)
 * cada 45s + cada vez que la pestaña vuelve a foco. Toda la evaluación
 * (precios + condición + ejecución) se hace en el server action.
 */
export function OrdersWatcher() {
    const router = useRouter()
    const lastRunRef = useRef<number>(0)
    const inFlightRef = useRef(false)

    useEffect(() => {
        let cancelled = false

        async function runOnce() {
            if (inFlightRef.current) return
            const now = Date.now()
            if (now - lastRunRef.current < MIN_INTERVAL_BETWEEN_RUNS_MS) return
            lastRunRef.current = now
            inFlightRef.current = true
            try {
                const res = await evaluatePendingOrdersAction()
                if (cancelled) return
                if (res.triggered > 0) {
                    toast.success(
                        res.triggered === 1
                            ? '1 orden ejecutada automáticamente'
                            : `${res.triggered} órdenes ejecutadas automáticamente`,
                        { description: 'Revisá tu actividad reciente.' }
                    )
                    router.refresh()
                }
                if (res.failed > 0) {
                    toast.error(`${res.failed} orden(es) fallaron al ejecutarse. Revisá tus posiciones.`)
                }
            } catch (e) {
                // Silencioso: no spamear al usuario por errores transitorios de red
                console.warn('OrdersWatcher tick failed', e)
            } finally {
                inFlightRef.current = false
            }
        }

        // Primera evaluación al montar (con pequeño retraso para no competir con la hidratación)
        const initial = setTimeout(runOnce, 4_000)
        const interval = setInterval(runOnce, POLL_INTERVAL_MS)

        const onVisibility = () => { if (document.visibilityState === 'visible') runOnce() }
        document.addEventListener('visibilitychange', onVisibility)
        window.addEventListener('focus', runOnce)

        return () => {
            cancelled = true
            clearTimeout(initial)
            clearInterval(interval)
            document.removeEventListener('visibilitychange', onVisibility)
            window.removeEventListener('focus', runOnce)
        }
    }, [router])

    return null
}
