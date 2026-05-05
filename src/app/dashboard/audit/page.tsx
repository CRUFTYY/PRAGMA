'use client'

import { createClient } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { format } from 'date-fns'

interface Asset {
    id: string
    name: string
    thesis_text: string
    created_at: string
}

export default function AuditPage() {
    const [assets, setAssets] = useState<Asset[]>([])
    const supabase = createClient()

    useEffect(() => {
        supabase.from('assets').select('*').then(({ data }) => {
            if (data) setAssets(data)
        })
    }, [supabase])

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Auditoría de Sesgos</h1>
                <p className="text-zinc-400">Revisión histórica de tus narrativas.</p>
            </div>

            <div className="grid gap-4">
                {assets.map(asset => (
                    <div key={asset.id} className="p-6 border border-white/[0.08] rounded-xl bg-zinc-900/20">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-white">{asset.name}</h3>
                            <span className="text-xs text-zinc-500">{format(new Date(asset.created_at), 'dd/MM/yyyy')}</span>
                        </div>
                        <div>
                            <h4 className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Tesis Original</h4>
                            <p className="text-zinc-300 italic">"{asset.thesis_text}"</p>
                        </div>
                    </div>
                ))}
                {assets.length === 0 && (
                    <p className="text-zinc-500">No hay datos suficientes para auditar.</p>
                )}
            </div>
        </div>
    )
}
