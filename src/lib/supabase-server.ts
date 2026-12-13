import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'

function buildServerClient(supabaseUrl: string, supabaseAnonKey: string, cookieStore: Awaited<ReturnType<typeof cookies>>) {
    return createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
            global: {
                fetch: (url, options) => {
                    const controller = new AbortController()
                    const timeoutId = setTimeout(() => controller.abort(), 4000)
                    return fetch(url, { ...options, signal: controller.signal })
                        .finally(() => clearTimeout(timeoutId))
                }
            },
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value, ...options })
                    } catch (error) {
                    }
                },
                remove(name: string, options: CookieOptions) {
                    try {
                        cookieStore.set({ name, value: '', ...options })
                    } catch (error) {
                    }
                },
            },
        }
    )
}

export const createClient = cache(async () => {
    const cookieStore = await cookies()
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (supabaseUrl && supabaseAnonKey) {
        return buildServerClient(supabaseUrl, supabaseAnonKey, cookieStore)
    }

    // Fail-closed sin throw en build/preview local cuando faltan variables Supabase.
    return {
        auth: {
            getUser: async () => ({ data: { user: null }, error: null }),
        },
    } as unknown as ReturnType<typeof buildServerClient>
})
