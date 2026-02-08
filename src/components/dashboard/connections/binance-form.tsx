'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Loader2, AlertTriangle, RefreshCw } from 'lucide-react'

export function BinanceForm({ onConnected }: { onConnected?: () => void }) {
    const [apiKey, setApiKey] = useState('')
    const [apiSecret, setApiSecret] = useState('')
    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
    const [message, setMessage] = useState('')
    const router = useRouter()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setStatus('idle')
        setMessage('')

        try {
            const res = await fetch('/api/connections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    exchange: 'binance',
                    apiKey,
                    apiSecret
                })
            })

            const data = await res.json()

            if (!res.ok) {
                throw new Error(data.details || data.error || 'Connection failed')
            }

            setStatus('success')
            setMessage('Conexión establecida exitosamente.')
            setApiKey('')
            setApiSecret('')
            if (onConnected) onConnected()
            router.refresh()

        } catch (error: any) {
            setStatus('error')
            setMessage(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-[#F3BA2F] flex items-center justify-center text-black font-bold text-xl">
                    <svg viewBox="0 0 32 32" className="w-6 h-6 fill-current">
                        <path d="M16 0l5.5 5.5-5.5 5.5-5.5-5.5L16 0zM8.5 7.5L3 13l5.5 5.5 5.5-5.5L8.5 7.5zm15 0l-5.5 5.5 5.5 5.5 5.5-5.5-5.5-5.5zM16 15l-5.5 5.5 5.5 5.5 5.5-5.5L16 15z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Binance</h3>
                    <p className="text-zinc-500 text-xs">Sincroniza tu historial de trades.</p>
                    <a
                        href="https://www.binance.com/en/my/settings/api-management"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-[#F3BA2F] hover:underline mt-1 block"
                    >
                        Obtener API Keys en Binance &rarr;
                    </a>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest font-bold text-zinc-500">API Key</label>
                    <input
                        type="text"
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-[#F3BA2F] outline-none transition-colors font-mono"
                        placeholder="Pegar API Key aquí"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest font-bold text-zinc-500">Secret Key</label>
                    <input
                        type="password"
                        value={apiSecret}
                        onChange={e => setApiSecret(e.target.value)}
                        className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-sm text-white focus:border-[#F3BA2F] outline-none transition-colors font-mono"
                        placeholder="Pegar Secret Key aquí"
                        required
                    />
                </div>

                {status === 'error' && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm p-3 rounded-lg flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                        <span>{message}</span>
                    </div>
                )}

                {status === 'success' && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-500 text-sm p-3 rounded-lg flex items-center gap-2">
                        <Check className="w-4 h-4" />
                        <span>{message}</span>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#F3BA2F] text-black font-bold rounded-lg hover:bg-[#FCD535] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Conectar Exchange'}
                </button>
            </form>
        </div>
    )
}
