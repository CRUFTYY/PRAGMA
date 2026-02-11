'use client'

import { useEffect, useState, useRef } from 'react'
import { usePrices } from '@/context/price-context'
import { toast } from 'sonner'

interface PriceAlert {
    id: string
    symbol: string
    target_price: number // prisma decimal comes as string/number usually, handling both
    condition: 'ABOVE' | 'BELOW'
    is_active: boolean
}

export function AlertManager() {
    const { prices } = usePrices()
    const [alerts, setAlerts] = useState<PriceAlert[]>([])
    const [triggeredAlerts, setTriggeredAlerts] = useState<Set<string>>(new Set()) // Local session triggered
    const [isFlashing, setIsFlashing] = useState(false)
    const audioRef = useRef<AudioContext | null>(null)

    // 1. Fetch alerts periodically
    const fetchAlerts = async () => {
        try {
            const res = await fetch('/api/alerts')
            if (res.ok) {
                const data = await res.json()
                // Filter only active ones
                setAlerts(data.filter((a: any) => a.is_active))
            }
        } catch (e) {
            console.error("Failed to fetch alerts", e)
        }
    }

    useEffect(() => {
        fetchAlerts()
        const interval = setInterval(fetchAlerts, 60000) // update list every min
        return () => clearInterval(interval)
    }, [])

    // 2. Play Sound
    const playSound = () => {
        try {
            if (!audioRef.current) {
                audioRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
            }
            const ctx = audioRef.current

            // Resume if suspended (browser policy)
            if (ctx.state === 'suspended') ctx.resume()

            const osc = ctx.createOscillator()
            const gainNode = ctx.createGain()

            osc.connect(gainNode)
            gainNode.connect(ctx.destination)

            osc.type = 'sine'
            osc.frequency.setValueAtTime(880, ctx.currentTime) // A5
            osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 1) // Drop to A4

            gainNode.gain.setValueAtTime(0.1, ctx.currentTime)
            gainNode.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 1)

            osc.start()
            osc.stop(ctx.currentTime + 1)
        } catch (e) {
            console.error("Audio play failed", e)
        }
    }

    // 3. Trigger Logic
    const trigger = async (alert: PriceAlert, currentPrice: number) => {
        if (triggeredAlerts.has(alert.id)) return // Already triggered in this session loop

        console.log(`⚡ ALERT TRIGGERED: ${alert.symbol} is ${currentPrice} (${alert.condition} ${alert.target_price})`)

        // Mark locally to avoid continuous trigger
        setTriggeredAlerts(prev => new Set(prev).add(alert.id))

        // Start effects
        playSound()
        setIsFlashing(true)
        toast.error(`ALERTA: ${alert.symbol} llegó a ${currentPrice}`, {
            duration: Infinity, // Stay until clicked
            action: {
                label: 'Ver',
                onClick: () => {
                    setIsFlashing(false)
                    // Scroll to alerts widget
                    const element = document.getElementById('alerts')
                    if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        // Optional: Highlight effect?
                        element.classList.add('ring-2', 'ring-purple-500')
                        setTimeout(() => element.classList.remove('ring-2', 'ring-purple-500'), 2000)
                    }
                }
            }
        })

        // Server side persistence
        try {
            // Create Notification
            await fetch('/api/notifications', {
                method: 'POST',
                body: JSON.stringify({
                    title: `Alerta de Precio: ${alert.symbol}`,
                    message: `${alert.symbol} ha cruzado tu objetivo de ${alert.target_price}. Precio actual: ${currentPrice}`,
                    type: 'ALERT'
                })
            })

            // Deactivate Alert
            await fetch(`/api/alerts/${alert.id}`, {
                method: 'PATCH',
                body: JSON.stringify({ is_active: false })
            })

            // Refund alerts list
            fetchAlerts()
        } catch (e) {
            console.error("Failed to sync alert trigger", e)
        }
    }

    // 4. Checking loop
    useEffect(() => {
        if (alerts.length === 0) return

        alerts.forEach(alert => {
            const currentPrice = prices[alert.symbol] // || prices[alert.symbol + 'USDT'] ?
            if (!currentPrice) return

            const target = Number(alert.target_price)

            if (alert.condition === 'ABOVE' && currentPrice >= target) {
                trigger(alert, currentPrice)
            } else if (alert.condition === 'BELOW' && currentPrice <= target) {
                trigger(alert, currentPrice)
            }
        })
    }, [prices, alerts]) // Re-check on every price update.

    // 5. Title Flashing
    useEffect(() => {
        if (!isFlashing) {
            document.title = 'PRAGMA | Dashboard' // Restore
            return
        }

        const originalTitle = document.title
        let on = false
        const interval = setInterval(() => {
            document.title = on ? '🔔 ALERTA DE PRECIO' : '⚡ PRAGMA'
            on = !on
        }, 1000)

        // Stop on interaction
        const stop = () => setIsFlashing(false)
        window.addEventListener('click', stop)
        window.addEventListener('keydown', stop)

        return () => {
            clearInterval(interval)
            document.title = 'PRAGMA | Dashboard'
            window.removeEventListener('click', stop)
            window.removeEventListener('keydown', stop)
        }
    }, [isFlashing])

    return null // Headless
}
