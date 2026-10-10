"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Zap } from "lucide-react"
import Link from "next/link"

const DISMISS_KEY = "pragma_upgrade_banner_dismissed"
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000 // 7 días

function shouldShow(): boolean {
  if (typeof window === "undefined") return false
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (raw) {
      const dismissed = JSON.parse(raw) as { at: number }
      if (Date.now() - dismissed.at < DISMISS_DURATION_MS) return false
    }
  } catch {
    // ignore
  }
  return true
}

export function UpgradeBanner() {
  const [visible, setVisible] = useState(false)

  // Leer localStorage solo en cliente (una vez montado), sin llamar setState sincrónicamente en el efecto
  useEffect(() => {
    const timer = setTimeout(() => setVisible(shouldShow()), 0)
    return () => clearTimeout(timer)
  }, [])

  const dismiss = () => {
    setVisible(false)
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify({ at: Date.now() }))
    } catch {
      // ignore
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-emerald-950/60 border-b border-emerald-500/20 text-sm">
            <div className="flex items-center gap-2 text-emerald-300 flex-1 min-w-0">
              <Zap className="w-3.5 h-3.5 flex-shrink-0 fill-emerald-400 text-emerald-400" />
              <span className="truncate text-xs">
                <span className="font-semibold text-emerald-200">PRAGMA PRO</span>
                {" · "}Desbloqueá cotizaciones en tiempo real, alertas ilimitadas y simulaciones avanzadas.
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/pricing"
                className="text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded-full transition-colors whitespace-nowrap"
              >
                Ver planes
              </Link>
              <button
                onClick={dismiss}
                className="touch-target text-zinc-500 hover:text-zinc-300 transition-colors p-0.5 rounded"
                aria-label="Cerrar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
