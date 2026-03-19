import { createClient } from '@/lib/supabase-server'
import { processAllPositions, serializePositions, EnrichedTransaction } from '@/lib/finance'
import { fetchExchangeRates } from '@/lib/exchange'
import { getBulkPrices } from '@/lib/prices'
import { cookies } from 'next/headers'
import { PositionCard } from '@/components/dashboard/positions/position-card'

export default async function PositionsPage() {
    const supabase = await createClient()
    const cookieStore = await cookies()
    const portfolioId = cookieStore.get('pragma_portfolio_id')?.value

    if (!portfolioId) {
        return (
            <div className="p-8 flex items-center justify-center h-[50vh]">
                <p className="text-zinc-500 text-sm">Selecciona o crea un portafolio para ver tus posiciones.</p>
            </div>
        )
    }

    const { data: transactions } = await supabase
        .from('transactions')
        .select('*')
        .eq('portfolio_id', portfolioId)
        .order('executed_at', { ascending: true })

    const rates = await fetchExchangeRates()
    const rawPositions = processAllPositions((transactions as EnrichedTransaction[]) || [], rates).filter(p => p.type !== 'FIAT')
    
    const activeSymbols = rawPositions.filter(p => !p.quantity.isZero()).map(p => p.symbol)
    const marketPrices = await getBulkPrices(activeSymbols)
    
    const enrichedPositions = rawPositions.map(pos => {
        if (!pos.quantity.isZero()) {
            const qtyNum = pos.quantity.toNumber();
            const currentPrice = marketPrices[pos.symbol] || pos.averageCost.toNumber();
            const currentValue = qtyNum * currentPrice;
            const unPl = currentValue - pos.totalCost.toNumber();
            const unPlPct = pos.totalCost.toNumber() > 0 ? (unPl / pos.totalCost.toNumber()) * 100 : 0;
            return {
                ...pos,
                currentValue: { toNumber: () => currentValue },
                unrealizedPL: { toNumber: () => unPl },
                unrealizedPLPercent: { toNumber: () => unPlPct }
            }
        }
        return pos
    })

    const serializedPositions = serializePositions(enrichedPositions)

    const activePositions = serializedPositions.filter(p => p.quantity > 0).sort((a,b) => b.totalCost - a.totalCost)
    const historicalPositions = serializedPositions.filter(p => p.quantity === 0).sort((a,b) => b.realizedPL! - a.realizedPL!)

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto flex flex-col gap-12">
            <div>
                <h1 className="text-2xl font-bold tracking-tighter text-white mb-2">Posiciones Activas</h1>
                <p className="text-sm text-zinc-400 mb-8">Tus inversiones en curso, donde actualmente estás expuesto a resultados del mercado.</p>
                
                {activePositions.length === 0 ? (
                    <div className="p-8 border border-white/5 border-dashed rounded-2xl text-center">
                        <p className="text-zinc-500 text-sm">No tienes posiciones activas.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {activePositions.map(pos => (
                            <PositionCard key={`active-${pos.symbol}`} position={pos} portfolioId={portfolioId} isHistorical={false} />
                        ))}
                    </div>
                )}
            </div>

            <div>
                <h1 className="text-2xl font-bold tracking-tighter text-white mb-2">Historial de Posiciones</h1>
                <p className="text-sm text-zinc-400 mb-8">Operaciones que ya han sido cerradas completamente, guardadas para evaluar su rendimiento.</p>
                
                {historicalPositions.length === 0 ? (
                    <div className="p-8 border border-white/5 border-dashed rounded-2xl text-center">
                        <p className="text-zinc-500 text-sm">Aún no has cerrado ninguna posición.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {historicalPositions.map(pos => (
                            <PositionCard key={`hist-${pos.symbol}`} position={pos} portfolioId={portfolioId} isHistorical={true} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
