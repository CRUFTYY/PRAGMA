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
                <div className="flex justify-between items-start z-10 w-full mb-4">
                    <div className="flex items-center gap-5">
                        {data.t === 'STOCK' ? (
                             <img 
                                 src={`https://ui-avatars.com/api/?name=${data.s}&background=202020&color=fff&size=128&font-size=0.45&bold=true`}
                                 alt={data.s}
                                 className="w-20 h-20 rounded-[20px] shadow-[0_0_30px_rgba(255,255,255,0.05)] border border-white/10"
                             />
                        ) : (
                             <div className="w-20 h-20 rounded-[20px] bg-zinc-900 border border-white/10 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.05)]">
                                  <span className="text-4xl font-black text-white">{symbolInitial}</span>
                             </div>
                        )}
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2 mb-1.5">
                                {isHistorical ? (
                                    <span className="px-2.5 py-1 rounded text-xs font-bold bg-zinc-800 text-zinc-400 uppercase tracking-wider">Histórico</span>
                                ) : (
                                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 uppercase tracking-wider shadow-[0_0_15px_rgba(99,102,241,0.2)]">Activo</span>
                                )}
                            </div>
                            <h3 className="text-4xl font-black text-white tracking-tighter leading-none">{data.s}</h3>
                        </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-1 opacity-90 mix-blend-plus-lighter pointer-events-none mt-2">
                         <div className="flex items-center gap-2">
                             <img src="/logo.svg" alt="PRAGMA" className="w-6 h-6 drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]" />
                             <span className="text-sm font-black tracking-widest uppercase bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">PRAGMA<span className="lowercase inline tracking-normal text-xs opacity-80">.investments</span></span>
                         </div>
                    </div>
                </div>

                <div className="z-10 flex flex-col gap-2">
                    <p className="text-sm text-zinc-400 font-medium">Resultados {isHistorical ? 'Realizados' : 'No Realizados'}</p>
                    <div className="flex items-end gap-3">
                        <span className={`text-6xl tracking-tighter ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{pnlPercent.toFixed(2)}%
                        </span>
                        {!privacyMode && (
                            <span className={`text-xl mb-1.5 font-medium ${isPositive ? 'text-emerald-500/70' : 'text-red-500/70'}`}>
                                {isPositive ? '+' : ''}{formatCurrency(pnl)}
                            </span>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/5 z-10">
                    <div>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Precio Compra</p>
                        <p className="text-xl font-medium text-white">{formatCurrency(data.ac)}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">
                            {isHistorical ? 'Precio Venta' : 'Mercado Actual'}
                        </p>
                        <p className="text-xl font-medium text-white">
                            {isHistorical ? formatCurrency(data.ac + (pnl / (data.q || 1))) : formatCurrency(data.cv ? data.cv / data.q : 0)}
                        </p>
                    </div>
                    
                    {!privacyMode && (
                        <>
                            <div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">Inversión ({data.q.toFixed(2)} nom.)</p>
                                <p className="text-base font-medium text-zinc-300">{formatCurrency(data.tc)}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1.5">{isHistorical ? 'Retorno Total' : 'Valor Actual'}</p>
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
