'use client'

import Link from 'next/link'
import { Plus, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'

export function EmptyPortfolioState() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center min-h-[60vh]"
        >
            <div className="text-center space-y-6 max-w-md">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10">
                    <TrendingUp className="w-8 h-8 text-emerald-400" />
                </div>

                <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-white">Crea tu primer Portafolio</h2>
                    <p className="text-sm text-zinc-400">
                        Un portafolio agrupa tus inversiones. Puedes tener varios (Broker USA, Cold Wallet, etc).
                    </p>
                </div>

                <Link
                    id="tour-create-portfolio-btn"
                    href="/dashboard/portfolios/new"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Crear Portafolio
                </Link>

                <p className="text-xs text-zinc-400">
                    Tarda 2 minutos. Después cargarás tu primer activo.
                </p>
            </div>
        </motion.div>
    )
}
