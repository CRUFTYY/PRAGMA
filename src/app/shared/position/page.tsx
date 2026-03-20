'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { formatCurrency } from '@/lib/finance'

import { Suspense } from 'react'

function SharedPositionContent() {
    const searchParams = useSearchParams()
    const [data, setData] = useState<any>(null)
    const [error, setError] = useState(false)

    useEffect(() => {
        const d = searchParams.get('d')
        if (d) {
            try {
                const decoded = JSON.parse(atob(d))
                setData(decoded)
            } catch (e) {
                setError(true)
            }
        } else {
            setError(true)
        }
    }, [searchParams])

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#050505]">
                <p className="text-zinc-500">Error cargando posición.</p>
            </div>
        )
    }

    if (!data) return null

    const isHistorical = data.h
    const privacyMode = data.p
    const pnl = isHistorical ? (data.rpnl || 0) : (data.upnl || 0)
    const isPositive = pnl >= 0
    const pnlPercent = isHistorical 
        ? (data.tc > 0 ? (pnl / data.tc) * 100 : 0)
        : (data.upnlp || 0)

    const symbolInitial = data.s.charAt(0)

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#050505] p-4 font-sans relative overflow-hidden">
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] blur-[120px] rounded-full opacity-10 ${isPositive ? 'bg-emerald-500' : 'bg-red-500'} pointer-events-none`} />

            <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }} 
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#111] to-[#0a0a0a] p-8 md:p-10 shadow-2xl flex flex-col gap-8 w-full max-w-lg mb-20"
            >
                {/* Logo PRAGMA Protagonista y Status minimizado */}
                <div className="flex justify-between items-center z-10 w-full mb-3">
                     <div className="flex items-center gap-3 opacity-90 mix-blend-plus-lighter pointer-events-none">
                          <img src="/logo.svg" alt="PRAGMA" className="w-8 h-8 drop-shadow-[0_0_12px_rgba(255,255,255,0.6)]" />
                          <span className="text-xl font-black tracking-widest uppercase bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">PRAGMA<span className="lowercase inline tracking-normal text-sm font-bold opacity-80">.investments</span></span>
                     </div>
                     {isHistorical ? (
                         <span className="text-[11px] font-bold text-zinc-600 uppercase tracking-widest">Histórico</span>
                     ) : (
                         <span className="flex items-center gap-2 text-[11px] font-bold text-indigo-400/70 uppercase tracking-widest">
                             <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.8)] absolute animate-ping opacity-50"></span>
                             <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)] relative"></span>
                             Activo
                         </span>
                     )}
                </div>

                <div className="flex items-center gap-5 z-10 w-full border-b border-white/5 pb-5 mb-3">
                    {data.t === 'STOCK' ? (
                         <img 
                             src={`https://storage.googleapis.com/iex/api/logos/${data.s}.png`}
                             onError={(e) => {
                                 const target = e.target as HTMLImageElement;
                                 if (target.src.includes('iex')) {
                                     target.src = `https://assets.parqet.com/logos/symbol/${data.s}?format=png`;
                                 } else if (target.src.includes('parqet')) {
                                     target.src = `https://ui-avatars.com/api/?name=${data.s}&background=202020&color=fff&size=128&font-size=0.3&bold=true&length=${Math.min(data.s.length, 4)}`;
                                 }
                             }}
                             alt={data.s}
                             className="w-20 h-20 rounded-[20px] shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10 object-contain bg-white/5 p-1.5"
                         />
                    ) : (
                         <div className="w-20 h-20 rounded-[20px] bg-zinc-900 border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.05)]">
                              <span className="text-3xl font-black text-white">{data.s.substring(0, 4)}</span>
                         </div>
                    )}
                    <h3 className="text-4xl font-black text-white tracking-tighter leading-none">{data.s}</h3>
                </div>

                <div className="z-10 flex flex-col gap-2">
                    <p className="text-xs text-[#9CA3AF] tracking-[0.05em] uppercase font-bold">Resultados {isHistorical ? 'Realizados' : 'No Realizados'}</p>
                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1">
                        <span className={`text-6xl tracking-tighter ${isPositive ? 'text-emerald-400' : 'text-[#FF6B6B]'}`}>
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                        {!privacyMode && (
                            <span className={`text-2xl font-medium ${isPositive ? 'text-emerald-500/80' : 'text-[#FF6B6B]/80'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(pnl)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-y-6 gap-x-5 pt-6 border-t border-white/5 z-10">
                    <div>
                        <p className="text-[11px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1.5 font-bold">Precio Compra</p>
                        <p className="text-xl font-medium text-white">{formatCurrency(data.ac)}</p>
                    </div>
                    <div>
                        <p className="text-[11px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1.5 font-bold">
                            {isHistorical ? 'Precio Venta' : 'Mercado Actual'}
                        </p>
                        <p className="text-xl font-medium text-white">
                            {isHistorical ? formatCurrency(data.ac + (pnl / (data.q || 1))) : formatCurrency(data.cv ? data.cv / data.q : 0)}
                        </p>
                    </div>
                    
                    {!privacyMode && (
                        <>
                            <div className="flex flex-col">
                                <p className="text-[11px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1 font-bold leading-relaxed">Inversión</p>
                                <p className="text-xs text-[#A1A1AA] mb-1.5 lowercase leading-[1.2]">({data.q.toFixed(2)} nom.)</p>
                                <p className="text-base font-medium text-zinc-300">{formatCurrency(data.tc)}</p>
                            </div>
                            <div className="flex flex-col justify-end">
                                <p className="text-[11px] text-[#9CA3AF] uppercase tracking-[0.05em] mb-1.5 font-bold">{isHistorical ? 'Retorno Total' : 'Valor Actual'}</p>
                                <p className="text-base font-medium text-zinc-300">
                                    {isHistorical ? formatCurrency(data.tc + pnl) : formatCurrency(data.cv)}
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </motion.div>
        </div>
    )
}

export default function SharedPositionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
            <SharedPositionContent />
        </Suspense>
    )
}
