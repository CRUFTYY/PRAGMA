import { NextResponse } from 'next/server'
import { fetchBenchmarkHistory } from '@/lib/benchmark'
import { createClient } from '@/lib/supabase-server'
import { checkRateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const requestSchema = z.object({
    symbols: z.array(z.string()).max(50),
    daysOffsets: z.array(z.number()).max(10)
})

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

        const isAllowed = checkRateLimit('historical_prices_api', user.id, 60, 60)
        if (!isAllowed) {
            return NextResponse.json({ error: 'Too Many Requests' }, { status: 429 })
        }

        const body = await request.json()
        const parsed = requestSchema.safeParse(body)
        if (!parsed.success) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 })
        }

        const { symbols, daysOffsets } = parsed.data
        const maxDays = Math.max(...daysOffsets, 30) // Ensure we fetch enough history

        // Deduplicate symbols and filter out CASH/FIAT types which don't need history
        const validSymbols = Array.from(new Set(symbols)).filter(s => s !== 'CASH' && s !== 'USD' && s !== 'ARS')

        // Fetch all histories in parallel
        const histories = await Promise.all(
            validSymbols.map(sym => fetchBenchmarkHistory(sym, maxDays))
        )

        const now = Date.now()
        const DAY_MS = 24 * 60 * 60 * 1000

        const result: Record<string, Record<number, number>> = {}

        histories.forEach(h => {
            if (!h || !h.data || h.data.length === 0) return
            
            result[h.symbol] = {}
            
            daysOffsets.forEach(offset => {
                const targetTime = now - (offset * DAY_MS)
                
                // Find the closest point before or exactly at targetTime
                let closestPoint = h.data[0]
                for (const point of h.data) {
                    if (point.t <= targetTime) {
                        closestPoint = point
                    } else {
                        break // Data is usually sorted past to present
                    }
                }
                
                // If the data is sorted from past to present, the loop above works if we iterate correctly.
                // Wait, benchmark.ts generates data from past to present:
                // mockData.push({ t: time, c: currentSimPrice }) where time goes from past to present.
                // So point.t is increasing.
                // Let's explicitly search backwards from the end to find the first point <= targetTime.
                let foundPoint = h.data[h.data.length - 1]
                for (let i = h.data.length - 1; i >= 0; i--) {
                    if (h.data[i].t <= targetTime) {
                        foundPoint = h.data[i]
                        break
                    }
                }

                result[h.symbol][offset] = foundPoint ? foundPoint.c : 0
            })
        })

        return NextResponse.json(result)

    } catch (e) {
        console.error('Error fetching historical prices:', e)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
