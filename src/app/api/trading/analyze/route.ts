import { NextRequest, NextResponse } from 'next/server'
import { analyzeRaw } from '@/lib/trading-analyzer'

export type { CompletedTrade, TradeStats, TradeAdvStats, SerializableRawTx } from '@/lib/trading-analyzer'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => null)
        const tradingData: string = body?.tradingData ?? ''
        if (!tradingData.trim()) {
            return NextResponse.json({ success: false, error: 'Trading data vacío' }, { status: 400 })
        }
        const result = analyzeRaw(tradingData)
        if ('error' in result) {
            return NextResponse.json({ success: false, error: result.error }, { status: 400 })
        }
        return NextResponse.json({ success: true, data: result })
    } catch (err) {
        console.error('[trading/analyze]', err)
        return NextResponse.json({ success: false, error: 'Error interno al procesar los datos.' }, { status: 500 })
    }
}
