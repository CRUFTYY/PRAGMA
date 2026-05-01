'use client'

import { useSettings } from '@/context/price-context'
import { WifiOff } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

export function OfflineBanner() {
    const { isConnected } = useSettings()
    const [show, setShow] = useState(false)

    // Delay showing the banner to avoid flickers on initial load or fast transient networks
    useEffect(() => {
        if (!isConnected) {
            const t = setTimeout(() => setShow(true), 3500)
            return () => clearTimeout(t)
        } else {
            setShow(false)
        }
    }, [isConnected])

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="bg-amber-500/15 border-b border-amber-500/30 text-amber-300 text-xs font-bold tracking-wide"
                >
                    <div className="flex items-center justify-center gap-2 py-2.5 px-4 shadow-[0_0_20px_rgba(245,158,11,0.15)]">
                        <WifiOff className="w-4 h-4" />
                        <span>Mercados en vivo inaccesibles en este momento. Estás visualizando los últimos precios conocidos en caché.</span>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
