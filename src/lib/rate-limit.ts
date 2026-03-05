import { LRUCache } from 'lru-cache'
import { NextResponse } from 'next/server'

// Simple in-memory rate limiter per IP/User to prevent brute force or DoS
// If hosted on Vercel Edge, memory is wiped between function invokations,
// but it heavily limits active concurrent bursts.
// For true persistence use @upstash/ratelimit. Right now this prevents single-instance spikes.

const rateLimiters = new Map<string, LRUCache<string, number>>()

export function checkRateLimit(
    namespace: string,
    key: string,
    limit: number,
    windowSec: number
) {
    if (!rateLimiters.has(namespace)) {
        rateLimiters.set(
            namespace,
            new LRUCache({
                max: 500, // keep max 500 IPs/users in memory per route
                ttl: windowSec * 1000 // Time to live based on window
            })
        )
    }

    const cache = rateLimiters.get(namespace)!
    const currentCount = cache.get(key) || 0

    if (currentCount >= limit) {
        return false // Rate limited
    }

    cache.set(key, currentCount + 1)
    return true
}
