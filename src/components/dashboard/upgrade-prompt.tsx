"use client"

import { useState, useEffect } from "react"
import { m, AnimatePresence } from "framer-motion"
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
        <m.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#0d120f] border-b border-[var(--pv2-line)] text-sm">
            <div className="flex items-center gap-2 text-[var(--pv2-ink)] flex-1 min-w-0">
              <Zap className="w-3.5 h-3.5 flex-shrink-0 text-[var(--pv2-accent)]" />
              <span className="truncate text-xs">
                <span className="font-semibold text-[var(--pv2-ink-strong)]">PRAGMA PRO</span>
                {" · "}Desbloqueá cotizaciones en tiempo real, alertas ilimitadas y simulaciones avanzadas.
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href="/pricing"
                className="pv2-btn-white text-xs font-semibold px-3 py-1 rounded-full transition-colors whitespace-nowrap"
              >
                Ver planes
              </Link>
              <button
                onClick={dismiss}
                className="touch-target text-[var(--pv2-muted)] hover:text-[var(--pv2-ink-strong)] transition-colors p-0.5 rounded"
                aria-label="Cerrar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
