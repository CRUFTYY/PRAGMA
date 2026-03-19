'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Eye, Save, Code, Loader2 } from 'lucide-react'
import { sileo as toast } from 'sileo'
import { updateSystemSetting } from '../actions'

export function TemplateEditor({ initialTemplate }: { initialTemplate: string }) {
    const [open, setOpen] = useState(false)
    const [template, setTemplate] = useState(initialTemplate)
    const [view, setView] = useState<'EDIT' | 'PREVIEW'>('EDIT')
    const [loading, setLoading] = useState(false)

    const handleSave = async () => {
        setLoading(true)
        try {
            await updateSystemSetting('EMAIL_TEMPLATE_PRICE_UPDATE', template)
            toast.success({ title: 'Plantilla guardada correctamente' })
            setOpen(false)
        } catch (error) {
            toast.error({ title: 'Error al guardar la plantilla' })
        } finally {
            setLoading(false)
        }
    }

    const previewHtml = template
        .replace(/{{name}}/g, 'Juan Perez')
        .replace(/{{price}}/g, '12.50')
        .replace(/{{date}}/g, '15/04/2026')

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button className="w-full py-2.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 text-[10px] font-black tracking-widest uppercase rounded-xl transition-all">
                    Ver/Modificar Plantilla
                </button>
            </DialogTrigger>
            <DialogContent className="bg-stone-950 border border-white/5 text-white max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[var(--shadow-xl)]">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle className="text-xl font-black uppercase tracking-tight">Editor de Plantilla Email</DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-6">
                    <div className="flex bg-zinc-900/50 p-1 rounded-xl border border-white/5">
                        <button
                            onClick={() => setView('EDIT')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${view === 'EDIT' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-500 hover:text-white'}`}
                        >
                            <Code className="w-3.5 h-3.5" />
                            Código HTML
                        </button>
                        <button
                            onClick={() => setView('PREVIEW')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${view === 'PREVIEW' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-500 hover:text-white'}`}
                        >
                            <Eye className="w-3.5 h-3.5" />
                            Previsualizar
                        </button>
                    </div>

                    {view === 'EDIT' ? (
                        <div className="space-y-4">
                            <textarea
                                value={template}
                                onChange={(e) => setTemplate(e.target.value)}
                                className="w-full h-[400px] bg-black/40 border border-white/10 rounded-2xl p-6 text-sm font-mono text-indigo-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all resize-none"
                                placeholder="Escribe tu HTML aquí..."
                            />
                            <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                                <p className="text-[10px] text-indigo-400/80 leading-relaxed font-bold uppercase tracking-wider mb-2">Variables Disponibles:</p>
                                <div className="flex flex-wrap gap-2">
                                    <code className="text-[9px] bg-zinc-800 px-2 py-1 rounded text-zinc-300">{"{{name}}"} - Nombre del usuario</code>
                                    <code className="text-[9px] bg-zinc-800 px-2 py-1 rounded text-zinc-300">{"{{price}}"} - Nuevo precio USD</code>
                                    <code className="text-[9px] bg-zinc-800 px-2 py-1 rounded text-zinc-300">{"{{date}}"} - Fecha de cobro</code>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#050505]">
                            <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                        </div>
                    )}
                </div>

                <DialogFooter className="p-6 pt-2 border-t border-white/5">
                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-black tracking-widest uppercase text-xs h-12 rounded-xl w-full"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-2" /> Guardar Plantilla</>}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
