'use client'

import { formatDistanceToNow, addDays, isPast } from 'date-fns'
import { es } from 'date-fns/locale'

interface Asset {
    id: string
    name: string
    created_at: string
    // In a real app we might store last_reviewed_at
}

export function ThesisClock({ assets }: { assets: Asset[] }) {
    const REVIEW_PERIOD_DAYS = 90

    return (
        <div className="space-y-4">
            {assets.map((asset) => {
                const nextReviewDate = addDays(new Date(asset.created_at), REVIEW_PERIOD_DAYS)
                const needsReview = isPast(nextReviewDate)

                return (
                    <div key={asset.id} className="flex items-center justify-between p-[var(--card-padding)] border border-[var(--widget-border)] bg-[var(--widget-header-bg)] rounded-lg">
                        <div>
                            <h4 className="font-medium text-white">{asset.name}</h4>
                            <p className="text-xs text-[var(--text-tertiary)]">Revisión programada</p>
                        </div>

                        <div className={`text-right ${needsReview ? 'text-red-400' : 'text-zinc-400'}`}>
                            {needsReview ? (
                                <span className="text-sm font-bold">¡Revisar Ahora!</span>
                            ) : (
                                <span className="text-sm">
                                    {formatDistanceToNow(nextReviewDate, { locale: es, addSuffix: true })}
                                </span>
                            )}
                        </div>
                    </div>
                )
            })}

            {assets.length === 0 && (
                <div className="text-center text-[var(--text-muted)] py-[var(--space-8)]">
                    No hay activos bajo gobernanza.
                </div>
            )}
        </div>
    )
}
