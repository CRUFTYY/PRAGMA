import { format } from 'date-fns'
import { MOCK_THESES } from '../_mock-views'

export default function MockAuditPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Auditoría de Sesgos</h1>
                <p className="text-zinc-400">Revisión histórica de tus narrativas.</p>
            </div>

            <div className="grid gap-4">
                {MOCK_THESES.map(thesis => (
                    <div key={thesis.id} className="p-6 border border-white/[0.08] rounded-xl bg-zinc-900/20">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-white">{thesis.name}</h3>
                            <span className="text-xs text-zinc-500">{format(new Date(thesis.created_at), 'dd/MM/yyyy')}</span>
                        </div>
                        <div>
                            <h4 className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Tesis Original</h4>
                            <p className="text-zinc-300 italic">&quot;{thesis.thesis_text}&quot;</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
