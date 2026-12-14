'use client'

import { useEffect, useState } from 'react'

export interface ClientDolarRate {
    name: string
    sell: number
}

interface DolarApiRow {
    venta?: number
}

const CLIENT_TTL = 5 * 60 * 1000
let clientCache: { rates: ClientDolarRate[]; ts: number } | null = null
let inFlightPromise: Promise<ClientDolarRate[] | null> | null = null

const ORDERED_HOUSES: ReadonlyArray<{ key: string; label: string }> = [
    { key: 'oficial', label: 'Oficial' },
    { key: 'bolsa', label: 'MEP' },
    { key: 'contadoconliqui', label: 'CCL' },
    { key: 'blue', label: 'Blue' },
    { key: 'cripto', label: 'Cripto' },
]

function parseDolarsPayload(dolars: Record<string, DolarApiRow> | undefined): ClientDolarRate[] | null {
    if (!dolars || typeof dolars !== 'object') return null

    const parsed: ClientDolarRate[] = []
    for (const house of ORDERED_HOUSES) {
        const raw = Number(dolars[house.key]?.venta)
        if (Number.isFinite(raw) && raw > 0) {
            parsed.push({ name: house.label, sell: Math.round(raw) })
        }
    }

    return parsed.length >= 3 ? parsed : null
}

async function fetchClientDolarRates(): Promise<ClientDolarRate[] | null> {
    if (clientCache && Date.now() - clientCache.ts < CLIENT_TTL) {
        return clientCache.rates
    }
    if (inFlightPromise) return inFlightPromise

    inFlightPromise = fetch('/api/market/rates', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: { dolars?: Record<string, DolarApiRow> } | null) => {
            const parsed = parseDolarsPayload(payload?.dolars)
            if (parsed) {
                clientCache = { rates: parsed, ts: Date.now() }
            }
            return parsed
        })
        .catch(() => null)
        .finally(() => {
            inFlightPromise = null
        })

    return inFlightPromise
}

/**
 * Mantiene sincronizadas en el cliente las cotizaciones reales del dólar (/api/market/rates)
 * para rutas estáticas o con caché ISR (/legal, /herramientas, /blog, /dashmock).
 */
export function useLiveDolarRates(
    initialRates?: ReadonlyArray<ClientDolarRate>,
    initialIsLive = false,
    enabled = true,
): { rates: ReadonlyArray<ClientDolarRate> | null; isLive: boolean } {
    const [fetchedRates, setFetchedRates] = useState<ClientDolarRate[] | null>(null)

    useEffect(() => {
        if (!enabled || typeof window === 'undefined') return
        let cancelled = false

        fetchClientDolarRates().then((next) => {
            if (!cancelled && next) {
                setFetchedRates(next)
            }
        })

        return () => {
            cancelled = true
        }
    }, [enabled])

    const validInitial =
        initialIsLive && initialRates && initialRates.length > 0 ? initialRates : null
    const activeRates = fetchedRates ?? validInitial

    return {
        rates: activeRates,
        isLive: Boolean(activeRates && activeRates.length > 0),
    }
}
